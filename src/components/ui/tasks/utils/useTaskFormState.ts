import { useState } from 'react'

import type { TaskFormValues } from './types'

// Ce fichier gère les valeurs du formulaire.
export function useTaskFormState(initialValues: TaskFormValues) {
  // Toutes les valeurs du formulaire sont stockées dans un seul objet d'état, avec une clé par champ
  const [values, setValues] = useState<TaskFormValues>(initialValues)

  // Fonction générique pour mettre à jour la valeur d'un champ
  function setFieldValue(key: string, next: string | string[]) {
    setValues((current) => ({
      ...current,
      [key]: next,
    }))
  }

  function getFieldValue(key: string): string | string[] {
    return values[key] ?? ''
  }

  return {
    values,
    setFieldValue,
    getFieldValue,
  }
}
