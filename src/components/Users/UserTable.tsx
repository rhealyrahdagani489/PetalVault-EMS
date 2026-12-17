import { Badge, Table, Text } from '@chakra-ui/react'
import { USER_FIELDS, type AppUser } from '@/types/user'

interface UserTableProps {
    users: AppUser[]
}

export default function UserTable({ users }: UserTableProps) {
    if (users.length === 0) {
        return (
            <Text fontSize='0.875rem' color='#5C6B63' py='2rem' textAlign='center'>
                No users found.
            </Text>
        )
    }

    return (
        <Table.ScrollArea borderWidth='1px' borderColor='#E2E0D8' borderRadius='xl' bg='#ffffff'>
            <Table.Root size={{ base: 'sm', md: 'md' }} interactive bg='#ffffff'>
                <Table.Header bg='#F2F5F3'>
                    <Table.Row bg='#F2F5F3' borderBottomWidth='1px' borderColor='#E2E0D8'>
                        {USER_FIELDS.map((col) => (
                            <Table.ColumnHeader
                                key={col.key}
                                bg='#F2F5F3'
                                color='#24302A'
                                whiteSpace='nowrap'
                                fontSize='0.8125rem'
                                fontWeight='700'
                            >
                                {col.label}
                            </Table.ColumnHeader>
                        ))}
                        <Table.ColumnHeader
                            bg='#F2F5F3'
                            color='#24302A'
                            whiteSpace='nowrap'
                            fontSize='0.8125rem'
                            fontWeight='700'
                        >
                            Role
                        </Table.ColumnHeader>
                    </Table.Row>
                </Table.Header>
                <Table.Body bg='#ffffff'>
                    {users.map((u) => (
                        <Table.Row
                            key={u.id}
                            bg='#ffffff'
                            _hover={{ bg: '#F9F8F4' }}
                            borderBottomWidth='1px'
                            borderColor='#ECEAE2'
                        >
                            {USER_FIELDS.map((col) => (
                                <Table.Cell
                                    key={col.key}
                                    bg='transparent'
                                    whiteSpace='nowrap'
                                    fontSize='0.875rem'
                                    color='#24302A'
                                >
                                    {u[col.key] || '—'}
                                </Table.Cell>
                            ))}
                            <Table.Cell bg='transparent' whiteSpace='nowrap'>
                                <Badge
                                    size='sm'
                                    bg={u.is_admin ? '#EAF1ED' : '#FCE8ED'}
                                    color={u.is_admin ? '#2C5042' : '#9E3E56'}
                                    borderRadius='full'
                                    px={2.5}
                                    fontWeight='700'
                                >
                                    {u.is_admin ? 'Admin' : 'Non-Admin'}
                                </Badge>
                            </Table.Cell>
                        </Table.Row>
                    ))}
                </Table.Body>
            </Table.Root>
        </Table.ScrollArea>
    )
}