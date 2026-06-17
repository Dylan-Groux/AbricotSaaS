export interface CreateProjectFormDTO {
  name: string
  description: string
}

export function toCreateProjectInputDTO(form: CreateProjectFormDTO): {
  name: string
  description: string
} {
  return {
    name: form.name.trim(),
    description: form.description.trim(),
  }
}
