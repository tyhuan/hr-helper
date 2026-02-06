import { Person } from './types';

// Fisher-Yates Shuffle
export const shuffleArray = <T,>(array: T[]): T[] => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

export const parseNames = (input: string): Person[] => {
  return input
    .split(/[\n,]+/) // Split by newline or comma
    .map(name => name.trim())
    .filter(name => name.length > 0)
    .map(name => ({
      id: crypto.randomUUID(),
      name
    }));
};

export const readFileContent = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => resolve(event.target?.result as string || '');
    reader.onerror = (error) => reject(error);
    reader.readAsText(file);
  });
};

export const generateMockData = (): Person[] => {
  const names = [
    "陳志豪", "林雅婷", "王大明", "張惠雯", "李冠宇", 
    "黃怡君", "楊宗翰", "劉欣儀", "吳承恩", "蔡佩珊",
    "許家豪", "鄭淑芬", "謝志偉", "郭亦珊", "洪偉哲",
    "曾郁婷", "邱建宏", "廖雅雯", "徐俊傑", "賴佳玲",
    "周美惠", "葉志明", "林志玲", "周杰倫", "蔡依林"
  ];
  
  return names.map(name => ({
    id: crypto.randomUUID(),
    name
  }));
};