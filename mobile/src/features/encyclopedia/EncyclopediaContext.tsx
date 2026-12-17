import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from 'react'

import { useAccounts } from '../../core/accounts/AccountServiceContext'
import { ageFromDateOfBirth } from '../../core/accounts/rules'
import { useProfile } from '../../core/accounts/SessionContext'
import { articlesForAge, prepareSearch, toCategories } from '../../core/articles/articles'
import type { Article, Category } from '../../core/articles/types'
import { useArticles } from './ArticlesContext'

/** What this person may read. Undefined until there are articles. */
type Encyclopedia = { categories: Category[]; search(query: string): Article[] } | undefined

const EncyclopediaContext = createContext<Encyclopedia>(undefined)

/** Applies the age limit for all screens of the encyclopedia. */
export function EncyclopediaProvider({ children }: { children: ReactNode }) {
  const { content: articles } = useArticles()
  const age = useAge()

  const encyclopedia = useMemo<Encyclopedia>(() => {
    const allowed = articles && articlesForAge(articles, age)
    return (
      allowed && {
        categories: toCategories(allowed),
        search: prepareSearch(allowed),
      }
    )
  }, [age, articles])

  return (
    <EncyclopediaContext.Provider value={encyclopedia}>{children}</EncyclopediaContext.Provider>
  )
}

/** The articles this person may read. Undefined until there are articles. */
export const useEncyclopedia = () => useContext(EncyclopediaContext)

/** Undefined while the age is not known, or when it cannot be read. */
function useAge(): number | undefined {
  const accounts = useAccounts()
  const profile = useProfile()
  const [age, setAge] = useState<number>()

  // Saving the profile gives a new one, so a changed age is read again
  useEffect(() => {
    let isCurrent = true
    accounts.getDetails(profile.id).then(
      ({ dateOfBirth }) => isCurrent && setAge(ageFromDateOfBirth(dateOfBirth, new Date())),
      () => isCurrent && setAge(undefined),
    )
    return () => {
      isCurrent = false
    }
  }, [accounts, profile])

  return age
}
