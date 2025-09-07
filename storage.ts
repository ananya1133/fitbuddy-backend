import { type User, type InsertUser, type WorkoutTemplate, type WorkoutSession, type DailyAffirmation, type InsertWorkoutSession, type UpdateUserProfile } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserProfile(userId: string, profile: UpdateUserProfile): Promise<User | undefined>;
  
  getWorkoutTemplates(): Promise<WorkoutTemplate[]>;
  getWorkoutTemplate(id: string): Promise<WorkoutTemplate | undefined>;
  
  createWorkoutSession(session: InsertWorkoutSession & { userId: string }): Promise<WorkoutSession>;
  getWorkoutSession(id: string): Promise<WorkoutSession | undefined>;
  updateWorkoutSession(id: string, updates: Partial<WorkoutSession>): Promise<WorkoutSession | undefined>;
  getUserWorkoutSessions(userId: string): Promise<WorkoutSession[]>;
  
  getDailyAffirmation(): Promise<DailyAffirmation | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private workoutTemplates: Map<string, WorkoutTemplate>;
  private workoutSessions: Map<string, WorkoutSession>;
  private affirmations: Array<DailyAffirmation>;

  constructor() {
    this.users = new Map();
    this.workoutTemplates = new Map();
    this.workoutSessions = new Map();
    this.affirmations = [
      {
        id: "1",
        text: "What you don't change you choose",
        isActive: true,
      },
      {
        id: "2", 
        text: "What you don't change you choose",
        isActive: true,
      },
      {
        id: "3",
        text: "What you don't change you choose",
        isActive: true,
      },
      {
        id: "4",
        text: "What you don't change you choose",
        isActive: true,
      },
      {
        id: "5",
        text: "What you don't change you choose",
        isActive: true,
      }
    ];

    // Initialize default workout templates
    this.initializeWorkoutTemplates();
  }

  private initializeWorkoutTemplates() {
    const templates: WorkoutTemplate[] = [
      {
        id: "day-1-push",
        name: "Day 1 - Push",
        type: "strength",
        estimatedDuration: 60,
        baseCaloriesPerMinute: 7,
        exercises: [
          { name: "Incline chest press", sets: 3, reps: "10-12", restTime: 90, caloriesPerRep: 0.8 },
          { name: "Flies", sets: 3, reps: "10-12", restTime: 90, caloriesPerRep: 0.6 },
          { name: "Shoulder press", sets: 3, reps: "10-12", restTime: 90, caloriesPerRep: 0.7 },
          { name: "Lateral raises", sets: 3, reps: "10-12", restTime: 90, caloriesPerRep: 0.5 },
          { name: "Rear delts", sets: 3, reps: "10-12", restTime: 90, caloriesPerRep: 0.5 },
          { name: "Triceps push down", sets: 3, reps: "10-12", restTime: 90, caloriesPerRep: 0.6 },
          { name: "Skull crushers", sets: 3, reps: "10-12", restTime: 90, caloriesPerRep: 0.6 }
        ]
      },
      {
        id: "day-2-pull",
        name: "Day 2 - Pull",
        type: "strength",
        estimatedDuration: 60,
        baseCaloriesPerMinute: 7,
        exercises: [
          { name: "Lat pull down (wide grip)", sets: 3, reps: "10-12", restTime: 90, caloriesPerRep: 0.8 },
          { name: "Cable rows (close grip)", sets: 3, reps: "10-12", restTime: 90, caloriesPerRep: 0.8 },
          { name: "Flat single hand rows", sets: 3, reps: "10-12", restTime: 90, caloriesPerRep: 0.7 },
          { name: "Incline bicep curls", sets: 3, reps: "10-12", restTime: 90, caloriesPerRep: 0.5 },
          { name: "Hammer curls", sets: 3, reps: "10-12", restTime: 90, caloriesPerRep: 0.5 },
          { name: "Forearm reverse curls", sets: 3, reps: "10-12", restTime: 90, caloriesPerRep: 0.4 }
        ]
      },
      {
        id: "day-3-legs",
        name: "Day 3 - Legs",
        type: "strength",
        estimatedDuration: 55,
        baseCaloriesPerMinute: 8,
        exercises: [
          { name: "Squats", sets: 3, reps: "10-12", restTime: 120, caloriesPerRep: 1.0 },
          { name: "Hamstring curls", sets: 3, reps: "10-12", restTime: 90, caloriesPerRep: 0.7 },
          { name: "Leg extensions", sets: 3, reps: "10-12", restTime: 90, caloriesPerRep: 0.6 },
          { name: "Hip thrust", sets: 3, reps: "10-12", restTime: 90, caloriesPerRep: 0.8 },
          { name: "Calf raises", sets: 3, reps: "10-12", restTime: 60, caloriesPerRep: 0.4 }
        ]
      },
      {
        id: "day-4-back-chest",
        name: "Day 4 - Back and Chest",
        type: "strength",
        estimatedDuration: 65,
        baseCaloriesPerMinute: 7,
        exercises: [
          { name: "Decline bench press", sets: 3, reps: "10-12", restTime: 90, caloriesPerRep: 0.9 },
          { name: "Flies", sets: 3, reps: "10-12", restTime: 90, caloriesPerRep: 0.6 },
          { name: "Close grip lat pull down", sets: 3, reps: "10-12", restTime: 90, caloriesPerRep: 0.8 },
          { name: "Wide grip rows", sets: 3, reps: "10-12", restTime: 90, caloriesPerRep: 0.8 },
          { name: "Shrugs", sets: 3, reps: "10-12", restTime: 90, caloriesPerRep: 0.5 },
          { name: "Hyper extensions", sets: 3, reps: "10-12", restTime: 90, caloriesPerRep: 0.6 }
        ]
      },
      {
        id: "day-5-arms",
        name: "Day 5 - Arms",
        type: "strength",
        estimatedDuration: 55,
        baseCaloriesPerMinute: 6,
        exercises: [
          { name: "Lateral raises", sets: 3, reps: "10-12", restTime: 90, caloriesPerRep: 0.5 },
          { name: "Rear delts", sets: 3, reps: "10-12", restTime: 90, caloriesPerRep: 0.5 },
          { name: "Triceps push down", sets: 3, reps: "10-12", restTime: 90, caloriesPerRep: 0.6 },
          { name: "Skull crushers", sets: 3, reps: "10-12", restTime: 90, caloriesPerRep: 0.6 },
          { name: "Incline bicep curls", sets: 3, reps: "10-12", restTime: 90, caloriesPerRep: 0.5 },
          { name: "Hammer curls", sets: 3, reps: "10-12", restTime: 90, caloriesPerRep: 0.5 },
          { name: "Shoulder press", sets: 3, reps: "10-12", restTime: 90, caloriesPerRep: 0.7 }
        ]
      },
      {
        id: "day-6-legs-repeat",
        name: "Day 6 - Legs",
        type: "strength",
        estimatedDuration: 55,
        baseCaloriesPerMinute: 8,
        exercises: [
          { name: "Squats", sets: 3, reps: "10-12", restTime: 120, caloriesPerRep: 1.0 },
          { name: "Hamstring curls", sets: 3, reps: "10-12", restTime: 90, caloriesPerRep: 0.7 },
          { name: "Leg extensions", sets: 3, reps: "10-12", restTime: 90, caloriesPerRep: 0.6 },
          { name: "Hip thrust", sets: 3, reps: "10-12", restTime: 90, caloriesPerRep: 0.8 },
          { name: "Calf raises", sets: 3, reps: "10-12", restTime: 60, caloriesPerRep: 0.4 }
        ]
      },
      {
        id: "day-7-circuit",
        name: "Day 7 - Circuit",
        type: "cardio",
        estimatedDuration: 45,
        baseCaloriesPerMinute: 12,
        exercises: [
          { name: "750m sprinting (14km/h speed)", sets: 1, reps: "1 session", restTime: 120, caloriesPerRep: 80 },
          { name: "Push-ups", sets: 1, reps: "30", restTime: 60, caloriesPerRep: 0.5 },
          { name: "Bicycle crunches", sets: 1, reps: "30", restTime: 60, caloriesPerRep: 0.3 },
          { name: "Squats", sets: 1, reps: "30", restTime: 60, caloriesPerRep: 0.6 },
          { name: "2 min plank", sets: 1, reps: "120 sec", restTime: 90, caloriesPerRep: 2.0 },
          { name: "Pull ups", sets: 1, reps: "12", restTime: 90, caloriesPerRep: 1.0 },
          { name: "250 skipping", sets: 1, reps: "250", restTime: 60, caloriesPerRep: 0.2 }
        ]
      }
    ];

    templates.forEach(template => {
      this.workoutTemplates.set(template.id, template);
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      height: insertUser.height ?? null,
      weight: insertUser.weight ?? null,
      fitnessLevel: insertUser.fitnessLevel ?? null,
      spotifyAccessToken: null,
      spotifyRefreshToken: null,
      createdAt: new Date()
    };
    this.users.set(id, user);
    return user;
  }

  async updateUserProfile(userId: string, profile: UpdateUserProfile): Promise<User | undefined> {
    const user = this.users.get(userId);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...profile };
    this.users.set(userId, updatedUser);
    return updatedUser;
  }

  async getWorkoutTemplates(): Promise<WorkoutTemplate[]> {
    return Array.from(this.workoutTemplates.values());
  }

  async getWorkoutTemplate(id: string): Promise<WorkoutTemplate | undefined> {
    return this.workoutTemplates.get(id);
  }

  async createWorkoutSession(sessionData: InsertWorkoutSession & { userId: string }): Promise<WorkoutSession> {
    const id = randomUUID();
    const session: WorkoutSession = {
      id,
      ...sessionData,
      endTime: null,
      completedExercises: [],
      totalCaloriesBurned: null,
    };
    this.workoutSessions.set(id, session);
    return session;
  }

  async getWorkoutSession(id: string): Promise<WorkoutSession | undefined> {
    return this.workoutSessions.get(id);
  }

  async updateWorkoutSession(id: string, updates: Partial<WorkoutSession>): Promise<WorkoutSession | undefined> {
    const session = this.workoutSessions.get(id);
    if (!session) return undefined;
    
    const updatedSession = { ...session, ...updates };
    this.workoutSessions.set(id, updatedSession);
    return updatedSession;
  }

  async getUserWorkoutSessions(userId: string): Promise<WorkoutSession[]> {
    return Array.from(this.workoutSessions.values()).filter(
      session => session.userId === userId
    );
  }

  async getDailyAffirmation(): Promise<DailyAffirmation | undefined> {
    const activeAffirmations = this.affirmations.filter(a => a.isActive);
    if (activeAffirmations.length === 0) return undefined;
    
    const today = new Date().toDateString();
    const hash = today.split('').reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0);
      return a & a;
    }, 0);
    
    const index = Math.abs(hash) % activeAffirmations.length;
    return activeAffirmations[index];
  }
}

export const storage = new MemStorage();
