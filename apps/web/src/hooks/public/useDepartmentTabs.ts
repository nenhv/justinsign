import { useEffect, useState, type KeyboardEvent } from 'react'
import { departmentFromHash, departments, nextDepartment, type Department } from '../../lib/public/departments'

export function useDepartmentTabs() {
  const [selected, setSelected] = useState<Department>(departments[0])

  useEffect(() => {
    function openFragment() {
      const department = departmentFromHash(window.location.hash)
      if (!department) return
      setSelected(department)
      document.getElementById(department.id)?.focus()
    }

    openFragment()
    window.addEventListener('hashchange', openFragment)
    return () => window.removeEventListener('hashchange', openFragment)
  }, [])

  function select(department: Department) {
    setSelected(department)
    window.history.replaceState(window.history.state, '', '#' + department.id)
  }

  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = nextDepartment(index, event.key)
    if (!next) return
    event.preventDefault()
    select(next)
    document.getElementById(next.id)?.focus()
  }

  return { selected, select, navigate }
}
