import { useState, type FormEvent } from 'react'
import { Button, Checkbox, CloseButton, Dialog, Field, Input, Portal, Stack, Text } from '@chakra-ui/react'
import { EMPTY_USER_FORM, USER_FIELDS, type AppUser, type UserFormValues } from '@/types/user'

interface UserFormDialogProps {
    open: boolean
    user: AppUser | null
    onClose: () => void
    onSubmit: (values: UserFormValues) => Promise<void>
}

export default function UserFormDialog({ open, user, onClose, onSubmit }: UserFormDialogProps) {
    const [values, setValues] = useState<UserFormValues>(() =>
        user ? { full_name: user.full_name, email: user.email, is_admin: user.is_admin } : EMPTY_USER_FORM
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
            setErrorMsg(err instanceof Error ? err.message : 'Unable to save user.')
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
                        maxW='28rem'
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
                                    {user ? 'Update User' : 'Add User'}
                                </Dialog.Title>
                            </Dialog.Header>
                            <Dialog.Body>
                                <Stack gap='0.875rem'>
                                    {USER_FIELDS.map((field) => (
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
                                    <Checkbox.Root
                                        checked={values.is_admin}
                                        onCheckedChange={(details) => {
                                            setErrorMsg(null)
                                            setValues((prev) => ({ ...prev, is_admin: Boolean(details.checked) }))
                                        }}
                                    >
                                        <Checkbox.HiddenInput />
                                        <Checkbox.Control
                                            borderColor='#3D6B59'
                                            _checked={{ bg: '#3D6B59', borderColor: '#3D6B59' }}
                                        />
                                        <Checkbox.Label fontSize='0.875rem' fontWeight='600' color='#24302A'>
                                            Admin
                                        </Checkbox.Label>
                                    </Checkbox.Root>
                                    {errorMsg && (
                                        <Text fontSize='0.8rem' fontWeight='600' color='#9E3E56'>
                                            {errorMsg}
                                        </Text>
                                    )}
                                </Stack>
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
                                    {user ? 'Update' : 'Add'}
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