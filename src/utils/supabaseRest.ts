const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/+$/, '')
const SUPABASE_ANON_KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim()
const AUTH_STORAGE_KEY = 'pv_auth_session'
const LOCAL_USERS_KEY = 'pv_local_auth_users'
const LOCAL_DB_PREFIX = 'pv_local_table_'

export interface SupabaseResult<T> {
    ok: boolean
    data: T | null
    error?: string
}

export interface AuthSession {
    access_token: string
    refresh_token: string
    expires_at?: number
    user: {
        id: string
        email?: string
    }
}

interface LocalAuthUser {
    id: string
    email: string
    password: string
    full_name: string
    is_admin: boolean
}

const DEFAULT_USERS: LocalAuthUser[] = [
    {
        id: '9ac19c1c-a88f-4960-8fc5-2e99ff9cafcf',
        email: 'admin@petalvault.app',
        password: '',
        full_name: 'PetalVault Admin',
        is_admin: true,
    },
    {
        id: '7b249e3d-b91a-4821-9fd4-3c88ee1daf10',
        email: 'staff@petalvault.app',
        password: '',
        full_name: 'PetalVault Staff',
        is_admin: false,
    },
]

function buildHeaders(extra?: Record<string, string>): Record<string, string> {
    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(extra ?? {}),
    }
    if (SUPABASE_ANON_KEY) {
        headers.apikey = SUPABASE_ANON_KEY
        if (!headers.Authorization) {
            headers.Authorization = `Bearer ${SUPABASE_ANON_KEY}`
        }
    }
    return headers
}

function normalizePath(path: string): string {
    return path.replace(/^\/+/, '').replace(/^rest\/v1\//, '').replace(/^v1\//, '')
}

function defaultTableRows<T>(table: string): T[] {
    if (table === 'ems-users') {
        return [
            {
                id: '9ac19c1c-a88f-4960-8fc5-2e99ff9cafcf',
                full_name: 'PetalVault Admin',
                email: 'admin@petalvault.app',
                is_admin: true,
            } as unknown as T,
            {
                id: '7b249e3d-b91a-4821-9fd4-3c88ee1daf10',
                full_name: 'PetalVault Staff',
                email: 'staff@petalvault.app',
                is_admin: false,
            } as unknown as T,
        ]
    }
    return []
}

function readLocalTable<T>(table: string): T[] {
    try {
        const raw = localStorage.getItem(`${LOCAL_DB_PREFIX}${table}`)
        return raw ? (JSON.parse(raw) as T[]) : defaultTableRows<T>(table)
    } catch {
        return defaultTableRows<T>(table)
    }
}

function writeLocalTable<T>(table: string, rows: T[]) {
    try {
        localStorage.setItem(`${LOCAL_DB_PREFIX}${table}`, JSON.stringify(rows))
    } catch {
        return
    }
}

function getLocalAuthUsers(): LocalAuthUser[] {
    try {
        const raw = localStorage.getItem(LOCAL_USERS_KEY)
        return raw ? (JSON.parse(raw) as LocalAuthUser[]) : DEFAULT_USERS
    } catch {
        return DEFAULT_USERS
    }
}

function saveLocalAuthUsers(users: LocalAuthUser[]) {
    try {
        localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users))
    } catch {
        return
    }
}

export function getAuthSession(): AuthSession | null {
    try {
        const raw = localStorage.getItem(AUTH_STORAGE_KEY)
        return raw ? (JSON.parse(raw) as AuthSession) : null
    } catch {
        return null
    }
}

export function setAuthSession(session: AuthSession | null) {
    if (!session) {
        localStorage.removeItem(AUTH_STORAGE_KEY)
        return
    }
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session))
}

export function clearAuthSession() {
    localStorage.removeItem(AUTH_STORAGE_KEY)
}

function signInLocal(cleanEmail: string, password: string): { ok: boolean; error?: string; session?: AuthSession } {
    const users = getLocalAuthUsers()
    const match = users.find((u) => u.email.toLowerCase() === cleanEmail)
    if (!match) {
        return { ok: false, error: 'Account not found. Please sign up first.' }
    }
    if (match.password && match.password !== password) {
        return { ok: false, error: 'Invalid email or password.' }
    }
    if (!password || password.length < 6) {
        return { ok: false, error: 'Password must be at least 6 characters.' }
    }

    const session: AuthSession = {
        access_token: `local_token_${match.id}`,
        refresh_token: `local_refresh_${match.id}`,
        user: { id: match.id, email: match.email },
    }
    setAuthSession(session)
    return { ok: true, session }
}

export async function signInWithEmail(
    email: string,
    password: string
): Promise<{ ok: boolean; error?: string; session?: AuthSession }> {
    const cleanEmail = email.trim().toLowerCase()

    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
        return signInLocal(cleanEmail, password)
    }

    try {
        const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
            method: 'POST',
            headers: buildHeaders(),
            body: JSON.stringify({ email: cleanEmail, password }),
        })
        const json = await res.json()
        if (!res.ok) {
            return { ok: false, error: json?.error_description || json?.msg || 'Invalid email or password.' }
        }
        const session: AuthSession = {
            access_token: json.access_token,
            refresh_token: json.refresh_token,
            expires_at: json.expires_at,
            user: { id: json.user?.id, email: json.user?.email },
        }
        setAuthSession(session)
        return { ok: true, session }
    } catch {
        return signInLocal(cleanEmail, password)
    }
}

function signUpLocal(cleanName: string, cleanEmail: string, password: string): { ok: boolean; error?: string; session?: AuthSession } {
    const users = getLocalAuthUsers()
    if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
        return { ok: false, error: 'An account with this email already exists.' }
    }

    const id = crypto.randomUUID()
    const newUser: LocalAuthUser = {
        id,
        email: cleanEmail,
        password,
        full_name: cleanName,
        is_admin: false,
    }
    saveLocalAuthUsers([...users, newUser])

    const tableUsers = readLocalTable<Record<string, unknown>>('ems-users')
    writeLocalTable('ems-users', [
        ...tableUsers,
        { id, full_name: cleanName, email: cleanEmail, is_admin: false },
    ])

    const session: AuthSession = {
        access_token: `local_token_${id}`,
        refresh_token: `local_refresh_${id}`,
        user: { id, email: cleanEmail },
    }
    setAuthSession(session)
    return { ok: true, session }
}

export async function signUpWithEmail(
    fullName: string,
    email: string,
    password: string
): Promise<{ ok: boolean; error?: string; session?: AuthSession }> {
    const cleanEmail = email.trim().toLowerCase()
    const cleanName = fullName.trim()

    if (!cleanName) return { ok: false, error: 'Full name is required.' }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return { ok: false, error: 'Enter a valid email address.' }
    if (password.length < 6) return { ok: false, error: 'Password must be at least 6 characters.' }

    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
        return signUpLocal(cleanName, cleanEmail, password)
    }

    try {
        const res = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
            method: 'POST',
            headers: buildHeaders(),
            body: JSON.stringify({
                email: cleanEmail,
                password,
                data: { full_name: cleanName },
            }),
        })
        const json = await res.json()
        if (!res.ok) {
            return { ok: false, error: json?.error_description || json?.msg || 'Unable to create account.' }
        }

        const userToken = json?.access_token || json?.session?.access_token
        const userId = json?.user?.id || json?.id || crypto.randomUUID()

        await fetch(`${SUPABASE_URL}/rest/v1/ems-users`, {
            method: 'POST',
            headers: buildHeaders({
                Prefer: 'return=minimal',
                ...(userToken ? { Authorization: `Bearer ${userToken}` } : {}),
            }),
            body: JSON.stringify({
                id: userId,
                full_name: cleanName,
                email: cleanEmail,
                is_admin: false,
            }),
        })

        if (userToken) {
            const session: AuthSession = {
                access_token: userToken,
                refresh_token: json.refresh_token || json.session?.refresh_token || '',
                expires_at: json.expires_at || json.session?.expires_at,
                user: { id: userId, email: cleanEmail },
            }
            setAuthSession(session)
            return { ok: true, session }
        }

        return { ok: true }
    } catch {
        return signUpLocal(cleanName, cleanEmail, password)
    }
}

export async function signOutUser(): Promise<void> {
    const session = getAuthSession()
    if (SUPABASE_URL && SUPABASE_ANON_KEY && session?.access_token && !session.access_token.startsWith('local_token_')) {
        try {
            await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
                method: 'POST',
                headers: buildHeaders({
                    Authorization: `Bearer ${session.access_token}`,
                }),
            })
        } catch {
            clearAuthSession()
            return
        }
    }
    clearAuthSession()
}

function handleLocalRest<T>(path: string, init?: RequestInit): SupabaseResult<T> {
    const [rawTable, rawQuery = ''] = normalizePath(path).split('?')
    const table = decodeURIComponent(rawTable)
    const method = (init?.method || 'GET').toUpperCase()
    const rows = readLocalTable<Record<string, unknown>>(table)

    const idMatch = rawQuery.match(/id=eq\.([^&]+)/)
    const targetId = idMatch ? decodeURIComponent(idMatch[1]) : null

    const emailMatch = rawQuery.match(/email=(?:eq|ilike)\.([^&]+)/)
    const targetEmail = emailMatch ? decodeURIComponent(emailMatch[1]).toLowerCase() : null

    if (method === 'GET') {
        let filtered = rows
        if (targetId) filtered = filtered.filter((r) => String(r.id) === targetId)
        if (targetEmail) filtered = filtered.filter((r) => String(r.email || '').toLowerCase() === targetEmail)
        return { ok: true, data: filtered as unknown as T }
    }

    if (method === 'POST') {
        const parsed = init?.body ? JSON.parse(String(init.body)) : {}
        const incoming = Array.isArray(parsed) ? parsed : [parsed]
        const created = incoming.map((item) => ({
            id: item.id || crypto.randomUUID(),
            created_at: new Date().toISOString(),
            ...item,
        }))
        writeLocalTable(table, [...rows, ...created])
        return { ok: true, data: created as unknown as T }
    }

    if (method === 'PATCH') {
        const updates = init?.body ? JSON.parse(String(init.body)) : {}
        const updatedRows: Record<string, unknown>[] = []
        const next = rows.map((r) => {
            if ((targetId && String(r.id) === targetId) || (targetEmail && String(r.email || '').toLowerCase() === targetEmail)) {
                const merged = { ...r, ...updates }
                updatedRows.push(merged)
                return merged
            }
            return r
        })
        writeLocalTable(table, next)
        return { ok: true, data: updatedRows as unknown as T }
    }

    if (method === 'DELETE') {
        const next = targetId ? rows.filter((r) => String(r.id) !== targetId) : rows
        writeLocalTable(table, next)
        return { ok: true, data: null }
    }

    return { ok: false, data: null }
}

export async function supabaseRest<T>(path: string, init?: RequestInit): Promise<SupabaseResult<T>> {
    const cleanPath = normalizePath(path)
    const session = getAuthSession()

    if (!SUPABASE_URL || !SUPABASE_ANON_KEY || session?.access_token?.startsWith('local_token_')) {
        return handleLocalRest<T>(cleanPath, init)
    }

    const extraHeaders: Record<string, string> = {
        ...(init?.headers as Record<string, string> | undefined),
    }
    if (session?.access_token && !session.access_token.startsWith('local_token_')) {
        extraHeaders.Authorization = `Bearer ${session.access_token}`
    }

    try {
        const res = await fetch(`${SUPABASE_URL}/rest/v1/${cleanPath}`, {
            ...init,
            headers: buildHeaders(extraHeaders),
        })
        if (!res.ok) {
            const errText = await res.text()
            return { ok: false, data: null, error: errText || `HTTP ${res.status}` }
        }
        if (res.status === 204) return { ok: true, data: null }
        return { ok: true, data: (await res.json()) as T }
    } catch (err) {
        return {
            ok: false,
            data: null,
            error: err instanceof Error ? err.message : 'Network request failed',
        }
    }
}

export async function isCurrentUserAdmin(): Promise<boolean> {
    const session = getAuthSession()
    const email = session?.user?.email?.trim().toLowerCase()
    if (!email) return false

    const { ok, data } = await supabaseRest<Array<{ is_admin?: boolean }>>(
        `ems-users?email=ilike.${encodeURIComponent(email)}&select=is_admin`
    )
    if (!ok || !Array.isArray(data) || data.length === 0) return false
    return Boolean(data[0]?.is_admin)
}