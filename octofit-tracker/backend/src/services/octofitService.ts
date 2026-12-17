import { Activity, Team, User, Workout } from '../models/index.js';
import mongoose from 'mongoose';

function invalidRequest(message: string) {
  return Object.assign(new Error(message), { status: 400 });
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (!input || typeof input !== 'object') {
    throw invalidRequest('Activity input is required');
  }

  const { userId, teamId, type, minutes } = input as {
    userId?: unknown;
    teamId?: unknown;
    type?: unknown;
    minutes?: unknown;
  };

  if (
    typeof userId !== 'string'
    || typeof teamId !== 'string'
    || typeof type !== 'string'
    || type.trim().length === 0
    || typeof minutes !== 'number'
    || !Number.isFinite(minutes)
    || minutes <= 0
  ) {
    throw invalidRequest('Valid userId, teamId, type, and positive minutes are required');
  }

  if (!mongoose.isValidObjectId(userId) || !mongoose.isValidObjectId(teamId)) {
    throw invalidRequest('Valid userId and teamId are required');
  }

  const [user, team] = await Promise.all([
    User.findById(userId).select('_id').lean(),
    Team.findById(teamId).select('_id').lean(),
  ]);
  if (!user || !team) {
    throw invalidRequest('User and team must exist');
  }

  return Activity.create({
    user: user._id,
    team: team._id,
    type: type.trim(),
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (!input || typeof input !== 'object') {
    throw invalidRequest('Team input is required');
  }

  const { name, mascot, members } = input as {
    name?: unknown;
    mascot?: unknown;
    members?: unknown;
  };
  if (
    typeof name !== 'string'
    || name.trim().length === 0
    || typeof mascot !== 'string'
    || mascot.trim().length === 0
  ) {
    throw invalidRequest('Valid name and mascot are required');
  }

  const memberIds = members === undefined ? [] : members;
  if (!Array.isArray(memberIds) || memberIds.some((id) => typeof id !== 'string' || !mongoose.isValidObjectId(id))) {
    throw invalidRequest('Members must be valid user IDs');
  }

  const uniqueMemberIds = [...new Set(memberIds)];
  const foundMembers = await User.find({ _id: { $in: uniqueMemberIds } }).select('_id').lean();
  if (foundMembers.length !== uniqueMemberIds.length) {
    throw invalidRequest('Every team member must exist');
  }

  const team = await Team.create({
    name: name.trim(),
    mascot: mascot.trim(),
    members: uniqueMemberIds,
  });
  await User.updateMany(
    { _id: { $in: uniqueMemberIds } },
    { $set: { team: team._id } },
  );
  return team;
}

export async function getLeaderboard() {
  const totals = await Activity.aggregate([
    {
      $group: {
        _id: '$team',
        totalPoints: { $sum: '$points' },
      },
    },
  ]);
  const teams = await Team.find(
    { _id: { $in: totals.map((entry) => entry._id) } },
  ).select('_id name').lean();
  const teamNames = new Map(
    teams.map((team) => [team._id.toString(), team.name]),
  );

  return totals
    .map((entry) => ({
      teamName: teamNames.get(entry._id.toString()) ?? 'Unknown team',
      totalPoints: entry.totalPoints,
    }))
    .sort((a, b) => b.totalPoints - a.totalPoints)
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail }).lean();
  if (!user) {
    throw Object.assign(new Error('User not found'), { status: 404 });
  }

  const activities = await Activity.find({ user: user._id })
    .sort({ occurredAt: -1 })
    .limit(10)
    .lean();
  const activityTypes = activities.map((activity) => activity.type.toLowerCase());
  const focusScores = new Map<string, number>();

  if (typeof user.fitnessGoal === 'string') {
    focusScores.set(user.fitnessGoal.toLowerCase(), 3);
  }
  for (const type of activityTypes) {
    let focus = '';
    if (type === 'run' || type === 'cycle') focus = 'endurance';
    if (type === 'strength' || type === 'weightlifting') focus = 'strength';
    if (type === 'walk' || type === 'yoga') focus = 'mobility';
    if (focus) focusScores.set(focus, (focusScores.get(focus) ?? 0) + 2);
  }

  const preferredFocus = [...focusScores.entries()]
    .sort((a, b) => b[1] - a[1])[0]?.[0];
  const workouts = await Workout.find(
    preferredFocus ? { focus: preferredFocus } : {},
  ).lean();

  return workouts.map((workout) => ({
    ...workout,
    reason: preferredFocus
      ? `Matches ${preferredFocus} activity pattern and fitness goal`
      : 'Matches your current activity profile',
  }));
}

export { User };
