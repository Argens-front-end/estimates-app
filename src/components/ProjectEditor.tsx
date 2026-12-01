import { useState } from 'react'
import { Button, Input } from 'glisse'
import type { Project } from '../lib/types'
import { paths, useGoBack } from '../lib/router'
import { NavBar } from './ui/NavBar'
import { Section } from './ui/Group'

interface Props {
  /** `null` creates a new project. */
  project: Project | null
  onSave: (title: string) => void
}

/** Full-screen form for creating a project or editing its details. */
export function ProjectEditor({ project, onSave }: Props) {
  const isNew = project === null
  const [title, setTitle] = useState(project?.title ?? '')
  const canSave = title.trim().length > 0
  const goBack = useGoBack()

  const save = () => {
    if (canSave) onSave(title.trim())
  }

  return (
    <div className="min-h-dvh pb-[calc(env(safe-area-inset-bottom)+24px)]">
      <NavBar
        title={isNew ? 'Новый объект' : 'Объект'}
        left={
          <Button size="lg" onClick={() => goBack(project ? paths.project(project.id) : paths.list())}>
            Отменить
          </Button>
        }
        right={
          <Button variant="filled" size="lg" disabled={!canSave} onClick={save}>
            {isNew ? 'Создать' : 'Готово'}
          </Button>
        }
      />
      <form
        onSubmit={(e) => {
          e.preventDefault()
          save()
        }}
      >
        <Section header="Название">
          <Input
            aria-label="Название объекта"
            autoFocus
            size="lg"
            className="w-full"
            value={title}
            placeholder="Например, Дом на Ленина"
            enterKeyHint="done"
            onValueChange={setTitle}
          />
        </Section>
        <button type="submit" hidden />
      </form>
    </div>
  )
}
