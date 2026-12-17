import { useState, type FormEvent } from 'react'
import { Button, CloseButton, Dialog, Field, Input, Portal, SimpleGrid, Text } from '@chakra-ui/react'
import { EMPTY_EMPLOYEE_FORM, EMPLOYEE_FIELDS, type Employee, type EmployeeFormValues } from '@/types/employee'

interface EmployeeFormDialogProps {
    open: boolean
    employee: Employee | null
    onClose: () => void
    onSubmit: (values: EmployeeFormValues) => Promise<void>
}

export default function EmployeeFormDialog({ open, employee, onClose, onSubmit }: EmployeeFormDialogProps) {
    const [values, setValues] = useState<EmployeeFormValues>(() =>
        employee
            ? {
                f_name: employee.f_name,
                m_name: employee.m_name,
                l_name: employee.l_name,
                ext_name: employee.ext_name,
                email: employee.email,
                phone: employee.phone,
            }
            : EMPTY_EMPLOYEE_FORM
    )
    const [saving, setSaving] = useState(false)
    const [errorMsg, setErrorMsg] = useState<string | null>(null)

    const handleClose = () => {
        if (saving) return
        setErrorMsg(null)
        onClose()
    }

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault()
        setSaving(true)
        setErrorMsg(null)
        try {
            await onSubmit(values)
            setErrorMsg(null)
            onClose()
        } catch (err) {
            setErrorMsg(err instanceof Error ? err.message : 'Unable to save employee.')
        } finally {
            setSaving(false)
        }
    }

    return (
        <Dialog.Root open={open} onOpenChange={(details) => { if (!details.open) handleClose() }} placement='center'>
            <Portal>
                <Dialog.Backdrop />
                <Dialog.Positioner px='1rem'>
                    <Dialog.Content
                        maxW='32rem'
                        borderRadius='2xl'
                        bg='#ffffff'
                        border='1px solid #E2E0D8'
                        boxShadow='0 20px 42px -14px rgba(61, 107, 89, 0.24)'
                    >
                        <form onSubmit={handleSubmit}>
                            <Dialog.Header>
                                <Dialog.Title
                                    fontFamily="'Plus Jakarta Sans', sans-serif"
                                    fontSize='1.125rem'
                                    fontWeight='800'
                                    color='#24302A'
                                >
                                    {employee ? 'Update Employee' : 'Add Employee'}
                                </Dialog.Title>
                            </Dialog.Header>
                            <Dialog.Body>
                                <SimpleGrid columns={{ base: 1, md: 2 }} gap='0.875rem'>
                                    {EMPLOYEE_FIELDS.map((field) => (
                                        <Field.Root key={field.key} required={field.required}>
                                            <Field.Label fontSize='0.8125rem' fontWeight='700' color='#24302A'>
                                                {field.label}
                                            </Field.Label>
                                            <Input
                                                type={field.type ?? 'text'}
                                                value={values[field.key]}
                                                onChange={(e) => {
                                                    setErrorMsg(null)
                                                    setValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                                                }}
                                                placeholder={field.placeholder}
                                                h='2.5rem'
                                                fontSize='0.875rem'
                                                bg='#FCFBF8'
                                                borderColor='#D8D5CB'
                                                color='#24302A'
                                                _focus={{
                                                    borderColor: '#3D6B59',
                                                    boxShadow: '0 0 0 1px #3D6B59',
                                                    bg: '#ffffff',
                                                }}
                                            />
                                        </Field.Root>
                                    ))}
                                </SimpleGrid>
                                {errorMsg && (
                                    <Text mt='0.75rem' fontSize='0.8rem' fontWeight='600' color='#9E3E56'>
                                        {errorMsg}
                                    </Text>
                                )}
                            </Dialog.Body>
                            <Dialog.Footer gap='0.5rem'>
                                <Button
                                    type='button'
                                    variant='outline'
                                    size='sm'
                                    borderRadius='xl'
                                    borderColor='#D8D5CB'
                                    color='#5C6B63'
                                    _hover={{ bg: '#F9F8F4', color: '#24302A' }}
                                    onClick={handleClose}
                                    disabled={saving}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type='submit'
                                    size='sm'
                                    borderRadius='xl'
                                    bg='#3D6B59'
                                    color='#ffffff'
                                    _hover={{ bg: '#2C5042' }}
                                    loading={saving}
                                >
                                    {employee ? 'Update' : 'Add'}
                                </Button>
                            </Dialog.Footer>
                            <Dialog.CloseTrigger asChild>
                                <CloseButton size='sm' color='#5C6B63' />
                            </Dialog.CloseTrigger>
                        </form>
                    </Dialog.Content>
                </Dialog.Positioner>
            </Portal>
        </Dialog.Root>
    )
}