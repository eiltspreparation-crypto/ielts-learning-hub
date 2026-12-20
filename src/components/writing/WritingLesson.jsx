import { writingTopics } from '../../data/writingTopics'
import LessonPage from '../LessonPage'

/** Materi Writing + tautan ke 3 latihan yang sesuai. */
export default function WritingLesson({ lesson, done }) {
  const practice = writingTopics
    .filter((t) => t.task === lesson.task && (lesson.task === 'task2' || t.module === lesson.module))
    .slice(0, 3)
    .map((t) => ({ to: `/writing/${t.id}`, label: t.title }))
  return <LessonPage lesson={lesson} done={done} backTo="/writing" backLabel="Kembali ke Writing" practice={practice} />
}
