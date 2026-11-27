export type WorkoutSet = {
  id: string;
  weight: string;
  reps: string;
};

export type Exercise = {
  id: string;
  name: string;
  sets: WorkoutSet[];
};

export type WorkoutRecord = {
  date: string;
  exercises: Exercise[];
};
