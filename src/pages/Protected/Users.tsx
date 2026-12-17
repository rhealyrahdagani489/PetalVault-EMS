import { useEffect, useState } from 'react'
import {
    Badge,
    Box,
    Button,
    Flex,
    Heading,
    HStack,
    Stack,
    Text,
} from '@chakra-ui/react'
import { keyframes } from '@emotion/react'
import { LuPlus, LuShieldCheck } from 'react-icons/lu'
import { Navigate } from 'react-router-dom'
import UserFormDialog from '@/components/dialogs/UserFormDialog'
import UserTable from '@/components/Users/UserTable'
import { useUsers } from '@/hooks/useUsers'
import type { UserFormValues } from '@/types/user'
import { getAuthSession } from '@/utils/supabaseRest'

const sageGlow = keyframes`
  0%, 100% {
    box-shadow: 0 10px 26px -10px rgba(61, 107, 89, 0.16), 0 0 0 1px rgba(226, 224, 216, 0.9);
  }
  50% {
    box-shadow: 0 14px 32px -8px rgba(44, 80, 66, 0.24), 0 0 0 1.5px rgba(61, 107, 89, 0.45);
  }
`

const validateUser = (values: UserFormValues): string | null => {
    if (!values.full_name.trim()) return 'Full name is required.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) return 'Enter a valid email address.'
    return null
}

async function resolveIsAdmin(): Promise<boolean> {
    const session = getAuthSession()
    const email = session?.user?.email
    if (!email) return false

    const baseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/+$/, '')
    const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
    if (!baseUrl || !anonKey) return false

    try {
        const token = session?.access_token && !session.access_token.startsWith('local_token_')
            ? session.access_token
            : anonKey
        const res = await fetch(
            `${baseUrl}/rest/v1/ems-users?email=eq.${encodeURIComponent(email)}&select=is_admin`,
            {
                headers: {
                    apikey: anonKey,
                    Authorization: `Bearer ${token}`,
                },
            }
        )
        if (!res.ok) return false
        const rows = (await res.json()) as Array<{ is_admin?: boolean }>
        return Boolean(rows[0]?.is_admin)
    } catch {
        return false
    }
}

export default function Users() {
    const { users, addUser } = useUsers()
    const [dialogOpen, setDialogOpen] = useState(false)
    const [isAdmin, setIsAdmin] = useState<boolean | null>(null)

    useEffect(() => {
        let active = true
        resolveIsAdmin().then((admin) => {
            if (active) setIsAdmin(admin)
        })
        return () => {
            active = false
        }
    }, [])

    if (isAdmin === false) {
        return <Navigate to='/dashboard' replace />
    }

    const handleAddUser = async (values: UserFormValues) => {
        if (!isAdmin) return
        const error = validateUser(values)
        if (error) throw new Error(error)

        await addUser({
            ...values,
            full_name: values.full_name.trim(),
            email: values.email.trim(),
        })
    }

    return (
        <Stack w='100%' gap='1.25rem'>
            <Flex
                direction={{ base: 'column', sm: 'row' }}
                justify='space-between'
                align={{ base: 'flex-start', sm: 'center' }}
                gap='0.75rem'
                bg='#ffffff'
                p={{ base: 4, md: 5 }}
                borderRadius='2xl'
                border='1px solid #E2E0D8'
                animation={`${sageGlow} 4s ease-in-out infinite`}
            >
                <Stack gap={1}>
                    <HStack gap={2}>
                        <Heading
                            fontFamily="'Plus Jakarta Sans', sans-serif"
                            fontSize={{ base: '1.25rem', md: '1.5rem' }}
                            fontWeight='800'
                            color='#24302A'
                        >
                            Access & System Users
                        </Heading>
                        <Badge
                            bg='#EAF1ED'
                            color='#2C5042'
                            borderRadius='full'
                            px={2.5}
                            fontWeight='700'
                        >
                            {users.length} {users.length === 1 ? 'account' : 'accounts'}
                        </Badge>
                    </HStack>
                    <HStack gap={1.5} color='#5C6B63' fontSize='0.8rem'>
                        <LuShieldCheck />
                        <Text>
                            {isAdmin === null
                                ? 'Verifying administrator permissions...'
                                : 'Admin access active: provision and review system accounts.'}
                        </Text>
                    </HStack>
                </Stack>

                {isAdmin && (
                    <Button
                        size={{ base: 'xs', md: 'sm' }}
                        bg='#3D6B59'
                        color='#ffffff'
                        borderRadius='xl'
                        _hover={{ bg: '#2C5042' }}
                        onClick={() => setDialogOpen(true)}
                    >
                        <LuPlus /> Add User
                    </Button>
                )}
            </Flex>

            <Box
                bg='#ffffff'
                p={{ base: 3, md: 5 }}
                borderRadius='2xl'
                border='1px solid #E2E0D8'
                animation={`${sageGlow} 4.5s ease-in-out infinite`}
                css={{
                    '& thead, & thead tr, & th': {
                        backgroundColor: '#F2F5F3 !important',
                        color: '#24302A !important',
                        borderColor: '#E2E0D8 !important',
                    },
                    '& tbody tr': {
                        backgroundColor: '#ffffff !important',
                    },
                    '& tbody tr:hover': {
                        backgroundColor: '#F9F8F4 !important',
                    },
                    '& tbody td': {
                        color: '#24302A !important',
                        borderColor: '#ECEAE2 !important',
                    },
                }}
            >
                <UserTable users={users} />
            </Box>

            {dialogOpen && isAdmin && (
                <UserFormDialog
                    open={dialogOpen}
                    user={null}
                    onClose={() => setDialogOpen(false)}
                    onSubmit={handleAddUser}
                />
            )}
        </Stack>
    )
}