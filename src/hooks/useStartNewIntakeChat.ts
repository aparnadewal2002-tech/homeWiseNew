import { useCallback } from 'react'
import { useNavigate } from 'react-router'
import { ROUTES } from '@/constants/routes'
import { useAppContext } from '@/contexts/AppContext'

export function useStartNewIntakeChat() {
  const navigate = useNavigate()
  const { startNewIntakeChat } = useAppContext()

  return useCallback(() => {
    startNewIntakeChat()
    navigate(ROUTES.INTAKE)
  }, [navigate, startNewIntakeChat])
}
