import { useEffect, useState } from 'react'
import { USER_TABLE, type AppUser, type UserFormValues } from '@/types/user'
import { notifyTransaction } from '@/utils/notify'
import { getAuthSession, setAuthSession, supabaseRest } from '@/utils/supabaseRest'

const sortByFullName = (list: AppUser[]) =>
    [...list].sort((a, b) => a.full_name.localeCompare(b.full_name))

export function useUsers() {
    const [users, setUsers] = useState<AppUser[]>([])
    const [loading, setLoading] = useState(true)

    const fetchUsers = async () => {
        const { ok, data } = await supabaseRest<AppUser[]>(`${USER_TABLE}?select=*&order=full_name.asc`)
        if (ok && Array.isArray(data)) {
            setUsers(sortByFullName(data))
        }
        setLoading(false)
    }

    useEffect(() => {
        let active = true
        supabaseRest<AppUser[]>(`${USER_TABLE}?select=*&order=full_name.asc`).then(({ ok, data }) => {
            if (!active) return
            if (ok && Array.isArray(data)) setUsers(sortByFullName(data))
            setLoading(false)
        })
        return () => {
            active = false
        }
    }, [])

    const addUser = async (values: UserFormValues) => {
        const cleanEmail = values.email.trim().toLowerCase()
        const cleanName = values.full_name.trim()
        const previousSession = getAuthSession()

        const baseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/+$/, '')
        const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim()
        let createdAuthId: string | undefined

        if (baseUrl && anonKey) {
            try {
                const tempPassword = `Pv#${crypto.randomUUID().slice(0, 12)}1!`
                const authRes = await fetch(`${baseUrl}/auth/v1/signup`, {
                    method: 'POST',
                    headers: {
                        apikey: anonKey,
                        ...(anonKey.startsWith('eyJ') ? { Authorization: `Bearer ${anonKey}` } : {}),
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        email: cleanEmail,
                        password: tempPassword,
                        data: { full_name: cleanName },
                    }),
                })
                const authJson = await authRes.json().catch(() => null)
                if (authRes.ok) {
                    createdAuthId = authJson?.user?.id || authJson?.id
                }
            } catch {
                createdAuthId = undefined
            }
            if (previousSession) {
                setAuthSession(previousSession)
            }
        }

        const payload: Record<string, unknown> = {
            full_name: cleanName,
            email: cleanEmail,
            is_admin: Boolean(values.is_admin),
        }
        if (createdAuthId) {
            payload.id = createdAuthId
        }

        const upsertRes = await supabaseRest<AppUser[]>(`${USER_TABLE}?on_conflict=email`, {
            method: 'POST',
            headers: {
                Prefer: 'resolution=merge-duplicates,return=representation',
            },
            body: JSON.stringify(payload),
        })

        if (upsertRes.ok) {
            await fetchUsers()
            notifyTransaction(true, 'User added', 'Failed to add user')
            return true
        }

        const patchRes = await supabaseRest<AppUser[]>(
            `${USER_TABLE}?email=ilike.${encodeURIComponent(cleanEmail)}`,
            {
                method: 'PATCH',
                headers: { Prefer: 'return=representation' },
                body: JSON.stringify({
                    full_name: cleanName,
                    is_admin: Boolean(values.is_admin),
                }),
            }
        )

        if (patchRes.ok && Array.isArray(patchRes.data) && patchRes.data.length > 0) {
            await fetchUsers()
            notifyTransaction(true, 'User added', 'Failed to add user')
            return true
        }

        const plainInsert = await supabaseRest<AppUser[]>(USER_TABLE, {
            method: 'POST',
            headers: { Prefer: 'return=representation' },
            body: JSON.stringify(payload),
        })

        if (plainInsert.ok) {
            await fetchUsers()
            notifyTransaction(true, 'User added', 'Failed to add user')
            return true
        }

        notifyTransaction(false, 'User added', 'Failed to add user — check Supabase table constraints')
        return false
    }

    const updateUser = async (id: string, values: UserFormValues) => {
        const cleanEmail = values.email.trim().toLowerCase()
        const cleanName = values.full_name.trim()
        const { ok, data } = await supabaseRest<AppUser[]>(
            `${USER_TABLE}?id=eq.${encodeURIComponent(id)}`,
            {
                method: 'PATCH',
                headers: { Prefer: 'return=representation' },
                body: JSON.stringify({
                    full_name: cleanName,
                    email: cleanEmail,
                    is_admin: Boolean(values.is_admin),
                }),
            }
        )
        if (ok) {
            const updated = Array.isArray(data) && data[0] ? data[0] : undefined
            setUsers((prev) =>
                sortByFullName(
                    prev.map((u) =>
                        u.id === id
                            ? (updated ?? { ...u, full_name: cleanName, email: cleanEmail, is_admin: Boolean(values.is_admin) })
                            : u
                    )
                )
            )
        }
        notifyTransaction(ok, 'User updated', 'Failed to update user')
        return ok
    }

    const deleteUser = async (id: string) => {
        const { ok } = await supabaseRest<null>(
            `${USER_TABLE}?id=eq.${encodeURIComponent(id)}`,
            { method: 'DELETE' }
        )
        if (ok) {
            setUsers((prev) => prev.filter((u) => u.id !== id))
        }
        notifyTransaction(ok, 'User deleted', 'Failed to delete user')
        return ok
    }

    return { users, loading, addUser, updateUser, deleteUser }
}