export interface Member {
  id: string;
  name: string;
  grade: string;
}

/**
 * Standard Fisher-Yates shuffle algorithm.
 */
export function shuffle<T>(array: T[]): T[] {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

/**
 * Performs a hierarchical lottery:
 * 1. Shuffles the order of grades (e.g., B4, M1, M2).
 * 2. Within each grade, shuffles the order of members.
 */
export function performLottery(members: Member[]): Member[] {
  if (!members || members.length === 0) return [];

  // 1. Get unique grades
  const grades = Array.from(new Set(members.map((m) => m.grade)));
  
  // 2. Shuffle the order of grades
  const shuffledGrades = shuffle(grades);
  
  // 3. Group members by grade and shuffle within each grade
  const result: Member[] = [];
  shuffledGrades.forEach((grade) => {
    const membersInGrade = members.filter((m) => m.grade === grade);
    const shuffledMembersInGrade = shuffle(membersInGrade);
    result.push(...shuffledMembersInGrade);
  });
  
  return result;
}
