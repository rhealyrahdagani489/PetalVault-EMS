import { Button, HStack, Table, Text } from '@chakra-ui/react'
import { LuPencil, LuTrash2 } from 'react-icons/lu'
import { EMPLOYEE_FIELDS, type Employee } from '@/types/employee'

interface EmployeeTableProps {
    employees: Employee[]
    onEdit: (employee: Employee) => void
    onDelete: (id: string) => void
    isAdmin?: boolean
}

export default function EmployeeTable({
    employees,
    onEdit,
    onDelete,
    isAdmin = true,
}: EmployeeTableProps) {
    if (employees.length === 0) {
        return (
            <Text fontSize='0.875rem' color='#5C6B63' py='2rem' textAlign='center'>
                No employees found.
            </Text>
        )
    }

    const visibleFields = isAdmin
        ? EMPLOYEE_FIELDS
        : EMPLOYEE_FIELDS.filter((col) => col.key !== 'email' && col.key !== 'phone')

    return (
        <Table.ScrollArea borderWidth='1px' borderColor='#E2E0D8' borderRadius='xl' bg='#ffffff'>
            <Table.Root
                size={{ base: 'sm', md: 'md' }}
                interactive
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
                <Table.Header>
                    <Table.Row>
                        {visibleFields.map((col) => (
                            <Table.ColumnHeader
                                key={col.key}
                                whiteSpace='nowrap'
                                fontSize='0.8125rem'
                                fontWeight='700'
                            >
                                {col.label}
                            </Table.ColumnHeader>
                        ))}
                        {isAdmin && (
                            <Table.ColumnHeader
                                textAlign='right'
                                whiteSpace='nowrap'
                                fontSize='0.8125rem'
                                fontWeight='700'
                            >
                                Actions
                            </Table.ColumnHeader>
                        )}
                    </Table.Row>
                </Table.Header>
                <Table.Body>
                    {employees.map((emp) => (
                        <Table.Row key={emp.id}>
                            {visibleFields.map((col) => (
                                <Table.Cell key={col.key} whiteSpace='nowrap' fontSize='0.875rem'>
                                    {emp[col.key] || '—'}
                                </Table.Cell>
                            ))}
                            {isAdmin && (
                                <Table.Cell textAlign='right' whiteSpace='nowrap'>
                                    <HStack justify='flex-end' gap='0.5rem'>
                                        <Button
                                            size='xs'
                                            variant='outline'
                                            borderColor='#9FC0B2'
                                            color='#2C5042'
                                            bg='#F9F8F4'
                                            _hover={{ bg: '#EAF1ED', borderColor: '#3D6B59' }}
                                            onClick={() => onEdit(emp)}
                                        >
                                            <LuPencil /> Update
                                        </Button>
                                        <Button
                                            size='xs'
                                            variant='subtle'
                                            bg='#FCE8ED'
                                            color='#9E3E56'
                                            _hover={{ bg: '#F4DCE2' }}
                                            onClick={() => onDelete(emp.id)}
                                        >
                                            <LuTrash2 /> Delete
                                        </Button>
                                    </HStack>
                                </Table.Cell>
                            )}
                        </Table.Row>
                    ))}
                </Table.Body>
            </Table.Root>
        </Table.ScrollArea>
    )
}