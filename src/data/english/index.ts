import { Exercise, Section } from '../../types';
import { section01 } from './section-01';
import { section02 } from './section-02';
import { section03 } from './section-03';
import { section04 } from './section-04';
import { section05 } from './section-05';
import { section06 } from './section-06';
import { section07 } from './section-07';
import { section08 } from './section-08';
import { section09 } from './section-09';
import { section10 } from './section-10';

export const ENGLISH_SECTIONS: Section[] = [
  section01,
  section02,
  section03,
  section04,
  section05,
  section06,
  section07,
  section08,
  section09,
  section10,
];

export function getAllEnglishExercises(): Exercise[] {
  const list: Exercise[] = [];
  for (const sec of ENGLISH_SECTIONS) {
    for (const node of sec.nodes) {
      for (const stage of node.stages) {
        list.push(...stage);
      }
    }
  }
  return list;
}

export function getPlacementTestExercises(): Exercise[] {
  return [
    section01.nodes[0].stages[0][2], // basic greeting MC
    section02.nodes[1].stages[0][1], // pronouns fill_blank
    section04.nodes[0].stages[1][0], // food word_bank
    section06.nodes[0].stages[1][0], // present simple MC
    section08.nodes[1].stages[0][0], // travel word_bank
    section10.nodes[6].stages[0][1], // past simple MC
  ];
}

export function getFreeReviewExercises(count = 8): Exercise[] {
  const pool = getAllEnglishExercises().filter((e) => e.type !== 'story_question');
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}
