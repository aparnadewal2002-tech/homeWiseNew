import { useAuth } from '@clerk/clerk-react'
import { useCallback, useMemo, useState } from 'react'
import { resolveAuthToken } from '@/lib/authToken'
import { uploadPhotoWithPresign } from '@/lib/uploadApi'
import { validateUploadFile } from '@/lib/uploadValidation'
import type { UploadItemState } from '@/types/upload'
import { UploadValidationError } from '@/types/upload'

function createUploadId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

type UploadFileOptions = {
  jobId: string
  file: File
  id?: string
  onProgress?: (progress: number) => void
}

type UploadFilesOptions = {
  jobId: string
  files: File[]
  onItemProgress?: (id: string, progress: number) => void
}

export function usePresignedUpload() {
  const { getToken } = useAuth()
  const [items, setItems] = useState<Record<string, UploadItemState>>({})
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const updateItem = useCallback((id: string, patch: Partial<UploadItemState>) => {
    setItems((current) => {
      const existing = current[id]
      if (!existing) {
        return current
      }

      return {
        ...current,
        [id]: { ...existing, ...patch },
      }
    })
  }, [])

  const registerFile = useCallback((file: File) => {
    const id = createUploadId()

    try {
      validateUploadFile(file)
      setError(null)
      setItems((current) => ({
        ...current,
        [id]: {
          id,
          file,
          status: 'idle',
          progress: 0,
        },
      }))
      return id
    } catch (validationError) {
      const message =
        validationError instanceof UploadValidationError
          ? validationError.message
          : 'Invalid file.'

      setError(message)
      setItems((current) => ({
        ...current,
        [id]: {
          id,
          file,
          status: 'error',
          progress: 0,
          error: message,
        },
      }))
      return id
    }
  }, [])

  const removeItem = useCallback((id: string) => {
    setItems((current) => {
      const next = { ...current }
      delete next[id]
      return next
    })
  }, [])

  const reset = useCallback(() => {
    setItems({})
    setError(null)
    setIsUploading(false)
  }, [])

  const uploadFile = useCallback(
    async ({ jobId, file, id: existingId, onProgress }: UploadFileOptions) => {
      const id = existingId ?? createUploadId()
      setError(null)
      setIsUploading(true)

      try {
        validateUploadFile(file)

        setItems((current) => ({
          ...current,
          [id]: {
            id,
            file,
            status: 'presigning',
            progress: 0,
          },
        }))

        const token = await resolveAuthToken(getToken)
        updateItem(id, { status: 'uploading', progress: 0 })

        const publicUrl = await uploadPhotoWithPresign(jobId, file, token, (progress) => {
          updateItem(id, { progress })
          onProgress?.(progress)
        })

        updateItem(id, {
          status: 'done',
          progress: 100,
          publicUrl,
          error: undefined,
        })

        return publicUrl
      } catch (uploadError) {
        const message =
          uploadError instanceof Error
            ? uploadError.message
            : 'Upload failed. Please try again.'

        updateItem(id, {
          status: 'error',
          error: message,
        })
        setError(message)
        throw uploadError
      } finally {
        setIsUploading(false)
      }
    },
    [getToken, updateItem],
  )

  const uploadFiles = useCallback(
    async ({ jobId, files, onItemProgress }: UploadFilesOptions) => {
      const publicUrls: string[] = []
      setError(null)
      setIsUploading(true)

      try {
        const token = await resolveAuthToken(getToken)

        for (const file of files) {
          const id = createUploadId()
          validateUploadFile(file)

          setItems((current) => ({
            ...current,
            [id]: {
              id,
              file,
              status: 'presigning',
              progress: 0,
            },
          }))

          updateItem(id, { status: 'uploading', progress: 0 })

          const publicUrl = await uploadPhotoWithPresign(jobId, file, token, (progress) => {
            updateItem(id, { progress })
            onItemProgress?.(id, progress)
          })

          updateItem(id, {
            status: 'done',
            progress: 100,
            publicUrl,
          })

          publicUrls.push(publicUrl)
        }

        return publicUrls
      } catch (uploadError) {
        const message =
          uploadError instanceof Error
            ? uploadError.message
            : 'Upload failed. Please try again.'

        setError(message)
        throw uploadError
      } finally {
        setIsUploading(false)
      }
    },
    [getToken, updateItem],
  )

  const itemList = useMemo(() => Object.values(items), [items])

  const completedUrls = useMemo(
    () =>
      itemList
        .filter((item) => item.status === 'done' && item.publicUrl)
        .map((item) => item.publicUrl as string),
    [itemList],
  )

  const hasReadyUploads = completedUrls.length > 0

  return {
    items: itemList,
    isUploading,
    error,
    hasReadyUploads,
    completedUrls,
    registerFile,
    removeItem,
    reset,
    uploadFile,
    uploadFiles,
    validateFile: validateUploadFile,
  }
}
