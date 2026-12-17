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
import EmployeeFormDialog from '@/components/dialogs/EmployeeFormDialog'
import EmployeeTable from '@/components/Employees/EmployeeTable'
import { useEmployees } from '@/hooks/useEmployees'
import type { Employee, EmployeeFormValues } from '@/types/employee'
import { getAuthSession } from '@/utils/supabaseRest'

const sageGlow = keyframes`
  0%, 100% {
    box-shadow: 0 10px 26px -10px rgba(61, 107, 89, 0.16), 0 0 0 1px rgba(226, 224, 216, 0.9);
  }
  50% {
    box-shadow: 0 14px 32px -8px rgba(44, 80, 66, 0.24), 0 0 0 1.5px rgba(61, 107, 89, 0.45);
  }
`

const encryptPhone = (plainPhone: string): string => {
    const key = import.meta.env.VITE_ENCRYPTION_KEY || 'PetalVault-Secret-Key-2026!'
    const bytes = new TextEncoder().encode(plainPhone.trim())
    const keyBytes = new TextEncoder().encode(key)
    const cipher = Array.from(bytes, (b, i) => b ^ keyBytes[i % keyBytes.length])
    return btoa(String.fromCharCode(...cipher))
}

const validateEmployee = (values: EmployeeFormValues): string | null => {
    if (!values.f_name.trim() || !values.l_name.trim()) return 'First name and last name are required.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) return 'Enter a valid email address.'
    if (!/^[0-9+\-\s()]{7,15}$/.test(values.phone.trim())) return 'Enter a valid phone number.'
    return null
}

async function resolveIsAdmin(): Promise<boolean> {
    const session = getAuthSession()
    const email = session?.user?.email?.trim().toLowerCase()
    if (!email) return false

    const baseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/+$/, '')
    const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
    if (!baseUrl || !anonKey) return false

    try {
        const token = session?.access_token && !session.access_token.startsWith('local_token_')
            ? session.access_token
            : anonKey
        const res = await fetch(
            `${baseUrl}/rest/v1/ems-users?email=ilike.${encodeURIComponent(email)}&select=is_admin`,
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

export default function Employees() {
    const { employees, addEmployee, updateEmployee, deleteEmployee } = useEmployees()
    const [dialogOpen, setDialogOpen] = useState(false)
    const [selected, setSelected] = useState<Employee | null>(null)
    const [isAdmin, setIsAdmin] = useState(false)

    useEffect(() => {
        let active = true
        resolveIsAdmin().then((admin) => {
            if (active) setIsAdmin(admin)
        })
        return () => {
            active = false
        }
    }, [])

    const handleAddClick = () => {
        if (!isAdmin) return
        setSelected(null)
        setDialogOpen(true)
    }

    const handleEditClick = (employee: Employee) => {
        if (!isAdmin) return
        setSelected(employee)
        setDialogOpen(true)
    }

    const handleDeleteClick = (id: string) => {
        if (!isAdmin) return
        void deleteEmployee(id)
    }

    const handleSubmit = async (values: EmployeeFormValues) => {
        if (!isAdmin) return
        const error = validateEmployee(values)
        if (error) throw new Error(error)

        const payload: EmployeeFormValues = {
            ...values,
            f_name: values.f_name.trim(),
            m_name: values.m_name.trim(),
            l_name: values.l_name.trim(),
            ext_name: values.ext_name.trim(),
            email: values.email.trim(),
            phone: encryptPhone(values.phone),
        }

        if (selected) await updateEmployee(selected.id, payload)
        else await addEmployee(payload)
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
                            Employee Directory
                        </Heading>
                        <Badge
                            bg='#EAF1ED'
                            color='#2C5042'
                            borderRadius='full'
                            px={2.5}
                            fontWeight='700'
                        >
                            {employees.length} {employees.length === 1 ? 'record' : 'records'}
                        </Badge>
                    </HStack>
                    <HStack gap={1.5} color='#5C6B63' fontSize='0.8rem'>
                        <LuShieldCheck />
                        <Text>
                            {isAdmin
                                ? 'Admin access active: create, edit, and delete enabled with phone encryption.'
                                : 'Standard view active: sensitive contact fields and edits are restricted.'}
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
                        onClick={handleAddClick}
                    >
                        <LuPlus /> Add Employee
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
                    '& th': {
                        backgroundColor: '#F2F5F3',
                        color: '#24302A',
                        borderColor: '#E2E0D8',
                    },
                    '& td': {
                        color: '#24302A',
                        borderColor: '#ECEAE2',
                    },
                    '& tr:hover td': {
                        backgroundColor: '#F9F8F4',
                    },
                }}
            >
                <EmployeeTable
                    employees={employees}
                    onEdit={handleEditClick}
                    onDelete={handleDeleteClick}
                />
            </Box>

            {dialogOpen && (
                <EmployeeFormDialog
                    key={selected?.id ?? 'new'}
                    open={dialogOpen}
                    employee={selected}
                    onClose={() => setDialogOpen(false)}
                    onSubmit={handleSubmit}
                />
            )}
        </Stack>
    )
}