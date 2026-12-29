import { useEffect } from 'react'

// Every page sets its own title, or moving between pages would leave the last one's in the tab
export default function useTitle(title) {
  useEffect(() => { document.title = title }, [title])
}
