import { useMemo, useState } from 'react'
import {
    Badge,
    Box,
    Button,
    Flex,
    HStack,
    Input,
    Stack,
    Table,
    Text,
} from '@chakra-ui/react'
import { LuCheck, LuCopy, LuPencil, LuSearch, LuTrash2, LuX } from 'react-icons/lu'
import type { AppUser } from '@/types/user'

type RoleFilter = 'all' | 'admin' | 'staff'

interface UserTableProps {
    users: AppUser[]
    onEdit?: (user: AppUser) => void
    onDelete?: (id: string) => void
}

export default function UserTable({ users, onEdit, onDelete }: UserTableProps) {
    const [search, setSearch] = useState('')
    const [roleFilter, setRoleFilter] = useState<RoleFilter>('all')
    const [copiedId, setCopiedId] = useState<string | null>(null)
    const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

    const counts = useMemo(() => {
        const admins = users.filter((u) => u.is_admin).length
        return {
            all: users.length,
            admin: admins,
            staff: users.length - admins,
        }
    }, [users])

    const filteredUsers = useMemo(() => {
        const q = search.trim().toLowerCase()
        return users.filter((user) => {
            if (roleFilter === 'admin' && !user.is_admin) return false
            if (roleFilter === 'staff' && user.is_admin) return false
            if (!q) return true
            return (
                user.full_name.toLowerCase().includes(q) ||
                user.email.toLowerCase().includes(q) ||
                user.id.toLowerCase().includes(q)
            )
        })
    }, [users, search, roleFilter])

    const handleCopyEmail = async (user: AppUser) => {
        try {
            await navigator.clipboard.writeText(user.email)
            setCopiedId(user.id)
            window.setTimeout(() => {
                setCopiedId((prev) => (prev === user.id ? null : prev))
            }, 1500)
        } catch {
            setCopiedId(null)
        }
    }

    const handleConfirmDelete = (id: string) => {
        if (!onDelete) return
        onDelete(id)
        setConfirmDeleteId(null)
    }

    const filterOptions: { key: RoleFilter; label: string; count: number }[] = [
        { key: 'all', label: 'All', count: counts.all },
        { key: 'admin', label: 'Admins', count: counts.admin },
        { key: 'staff', label: 'Staff', count: counts.staff },
    ]

    return (
        <Stack gap={4} w='100%'>
            <Flex
                direction={{ base: 'column', md: 'row' }}
                justify='space-between'
                align={{ base: 'stretch', md: 'center' }}
                gap={3}
            >
                <HStack
                    flex='1'
                    maxW={{ base: '100%', md: '340px' }}
                    bg='#F9F8F4'
                    border='1px solid #E2E0D8'
                    borderRadius='xl'
                    px={3}
                    gap={2}
                    _focusWithin={{ borderColor: '#3D6B59', bg: '#ffffff' }}
                >
                    <LuSearch color='#5C6B63' />
                    <Input
                        size='sm'
                        variant='subtle'
                        bg='transparent'
                        px={0}
                        placeholder='Search name, email, or ID...'
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        color='#24302A'
                    />
                    {search && (
                        <Button
                            size='2xs'
                            variant='ghost'
                            color='#5C6B63'
                            onClick={() => setSearch('')}
                            minW='auto'
                            px={1}
                        >
                            <LuX />
                        </Button>
                    )}
                </HStack>

                <HStack gap={2} wrap='wrap'>
                    {filterOptions.map((option) => {
                        const active = roleFilter === option.key
                        return (
                            <Button
                                key={option.key}
                                size='xs'
                                borderRadius='full'
                                px={3}
                                bg={active ? '#3D6B59' : '#F9F8F4'}
                                color={active ? '#ffffff' : '#24302A'}
                                border='1px solid'
                                borderColor={active ? '#3D6B59' : '#E2E0D8'}
                                _hover={{
                                    bg: active ? '#2C5042' : '#EAF1ED',
                                }}
                                onClick={() => setRoleFilter(option.key)}
                            >
                                {option.label} ({option.count})
                            </Button>
                        )
                    })}
                </HStack>
            </Flex>

            {filteredUsers.length === 0 ? (
                <Box
                    py={10}
                    px={4}
                    textAlign='center'
                    borderWidth='1px'
                    borderStyle='dashed'
                    borderColor='#E2E0D8'
                    borderRadius='xl'
                    bg='#F9F8F4'
                >
                    <Text color='#24302A' fontWeight='600' fontSize='0.95rem'>
                        No matching system users found.
                    </Text>
                    <Text color='#5C6B63' fontSize='0.8rem' mt={1}>
                        Try clearing your search or switching the role filter.
                    </Text>
                </Box>
            ) : (
                <Table.ScrollArea borderWidth='1px' borderColor='#E2E0D8' borderRadius='xl'>
                    <Table.Root size='sm' variant='line'>
                        <Table.Header>
                            <Table.Row>
                                <Table.ColumnHeader>Full Name</Table.ColumnHeader>
                                <Table.ColumnHeader>Email</Table.ColumnHeader>
                                <Table.ColumnHeader>Account ID</Table.ColumnHeader>
                                <Table.ColumnHeader>Role</Table.ColumnHeader>
                                {(onEdit || onDelete) && (
                                    <Table.ColumnHeader textAlign='right'>Actions</Table.ColumnHeader>
                                )}
                            </Table.Row>
                        </Table.Header>
                        <Table.Body>
                            {filteredUsers.map((user) => {
                                const isConfirming = confirmDeleteId === user.id
                                const isCopied = copiedId === user.id
                                return (
                                    <Table.Row key={user.id}>
                                        <Table.Cell fontWeight='600' whiteSpace='nowrap'>
                                            {user.full_name}
                                        </Table.Cell>
                                        <Table.Cell whiteSpace='nowrap'>
                                            <HStack gap={2}>
                                                <Text fontSize='0.85rem'>{user.email}</Text>
                                                <Button
                                                    size='2xs'
                                                    variant='ghost'
                                                    color={isCopied ? '#2C5042' : '#5C6B63'}
                                                    _hover={{ bg: '#EAF1ED', color: '#2C5042' }}
                                                    onClick={() => handleCopyEmail(user)}
                                                    minW='auto'
                                                    px={1.5}
                                                    title='Copy email'
                                                >
                                                    {isCopied ? <LuCheck /> : <LuCopy />}
                                                </Button>
                                            </HStack>
                                        </Table.Cell>
                                        <Table.Cell>
                                            <Text
                                                fontFamily='monospace'
                                                fontSize='0.75rem'
                                                color='#5C6B63'
                                            >
                                                {user.id.slice(0, 8)}...
                                            </Text>
                                        </Table.Cell>
                                        <Table.Cell>
                                            <Badge
                                                bg={user.is_admin ? '#EAF1ED' : '#F4DCE2'}
                                                color={user.is_admin ? '#2C5042' : '#5C2B3B'}
                                                borderRadius='full'
                                                px={2.5}
                                                fontWeight='700'
                                            >
                                                {user.is_admin ? 'Admin' : 'Staff'}
                                            </Badge>
                                        </Table.Cell>
                                        {(onEdit || onDelete) && (
                                            <Table.Cell textAlign='right' whiteSpace='nowrap'>
                                                <HStack justify='flex-end' gap={2}>
                                                    {isConfirming ? (
                                                        <>
                                                            <Button
                                                                size='xs'
                                                                bg='#C53030'
                                                                color='#ffffff'
                                                                _hover={{ bg: '#9B2C2C' }}
                                                                onClick={() => handleConfirmDelete(user.id)}
                                                            >
                                                                Confirm
                                                            </Button>
                                                            <Button
                                                                size='xs'
                                                                variant='outline'
                                                                borderColor='#E2E0D8'
                                                                color='#5C6B63'
                                                                _hover={{ bg: '#F9F8F4' }}
                                                                onClick={() => setConfirmDeleteId(null)}
                                                            >
                                                                Cancel
                                                            </Button>
                                                        </>
                                                    ) : (
                                                        <>
                                                            {onEdit && (
                                                                <Button
                                                                    size='xs'
                                                                    variant='outline'
                                                                    borderColor='#3D6B59'
                                                                    color='#3D6B59'
                                                                    _hover={{ bg: '#EAF1ED' }}
                                                                    onClick={() => onEdit(user)}
                                                                >
                                                                    <LuPencil /> Edit
                                                                </Button>
                                                            )}
                                                            {onDelete && (
                                                                <Button
                                                                    size='xs'
                                                                    variant='outline'
                                                                    borderColor='#C53030'
                                                                    color='#C53030'
                                                                    _hover={{ bg: '#FFF5F5' }}
                                                                    onClick={() => setConfirmDeleteId(user.id)}
                                                                >
                                                                    <LuTrash2 /> Delete
                                                                </Button>
                                                            )}
                                                        </>
                                                    )}
                                                </HStack>
                                            </Table.Cell>
                                        )}
                                    </Table.Row>
                                )
                            })}
                        </Table.Body>
                    </Table.Root>
                </Table.ScrollArea>
            )}
        </Stack>
    )
}