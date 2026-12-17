import { useState, type FormEvent } from 'react'
import { Box, Button, Field, Heading, IconButton, Input, Stack, Text } from '@chakra-ui/react'
import { keyframes } from '@emotion/react'
import { LuEye, LuEyeOff } from 'react-icons/lu'
import { useNavigate } from 'react-router-dom'
import { signInWithEmail } from '@/utils/supabaseRest'

const buttonFlow = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`

type LoginValues = { email: string; password: string }

const LOGIN_FIELDS: { name: keyof LoginValues; label: string; type: string; placeholder: string; autoComplete: string }[] = [
    { name: 'email', label: 'Email', type: 'email', placeholder: 'admin@rosevault.com', autoComplete: 'email' },
    { name: 'password', label: 'Password', type: 'password', placeholder: 'Enter your password', autoComplete: 'current-password' },
]

export default function LoginForm() {
    const navigate = useNavigate()
    const [values, setValues] = useState<LoginValues>({ email: '', password: '' })
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleChange = (name: keyof LoginValues, value: string) => {
        if (error) setError('')
        setValues((prev) => ({ ...prev, [name]: value }))
    }

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault()
        if (!values.email.trim() || !values.password) {
            setError('Please enter your email and password.')
            return
        }
        setLoading(true)
        const result = await signInWithEmail(values.email.trim(), values.password)
        setLoading(false)
        if (!result.ok) {
            setError(result.error || 'Sign in failed.')
            return
        }
        navigate('/dashboard', { replace: true })
    }

    return (
        <Box as='form' onSubmit={handleSubmit} w='100%' bg='transparent'>
            <Stack gap='1.25rem'>
                <Stack gap='0.25rem'>
                    <Heading fontSize={{ base: '1.375rem', md: '1.5rem' }} fontWeight='700' color='#4a0d27' lineHeight='1.3'>
                        Sign in
                    </Heading>
                    <Text fontSize='0.875rem' color='#831843'>
                        Enter your credentials to access RoseVault EMS
                    </Text>
                </Stack>

                <Stack gap='1rem'>
                    {LOGIN_FIELDS.map((field) => {
                        const isPassword = field.name === 'password'
                        const inputType = isPassword && showPassword ? 'text' : field.type
                        return (
                            <Field.Root key={field.name} required>
                                <Field.Label fontSize='0.875rem' fontWeight='600' color='#4a0d27'>
                                    {field.label}
                                </Field.Label>
                                <Box position='relative' w='100%'>
                                    <Input
                                        type={inputType}
                                        value={values[field.name]}
                                        onChange={(e) => handleChange(field.name, e.target.value)}
                                        placeholder={field.placeholder}
                                        autoComplete={field.autoComplete}
                                        h='2.75rem'
                                        fontSize='0.9375rem'
                                        bg='#fffafd'
                                        color='#3b071e'
                                        borderColor='#f9a8d4'
                                        _placeholder={{ color: '#be185d80' }}
                                        _hover={{ borderColor: '#f472b6' }}
                                        _focus={{ borderColor: '#db2777', boxShadow: '0 0 0 1px #db2777' }}
                                        pr={isPassword ? '2.75rem' : '0.875rem'}
                                    />
                                    {isPassword && (
                                        <IconButton
                                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                                            variant='ghost'
                                            color='#9d174d'
                                            _hover={{ bg: '#fce7f3', color: '#be185d' }}
                                            size='sm'
                                            position='absolute'
                                            right='0.25rem'
                                            top='50%'
                                            transform='translateY(-50%)'
                                            onClick={() => setShowPassword((prev) => !prev)}
                                        >
                                            {showPassword ? <LuEyeOff /> : <LuEye />}
                                        </IconButton>
                                    )}
                                </Box>
                            </Field.Root>
                        )
                    })}
                </Stack>

                {error && (
                    <Box bg='#fff1f2' borderWidth='1px' borderColor='#fecdd3' borderRadius='md' px={3} py={2}>
                        <Text fontSize='0.8125rem' color='#be123c' fontWeight='500'>
                            {error}
                        </Text>
                    </Box>
                )}

                <Button
                    type='submit'
                    loading={loading}
                    w='100%'
                    h='2.85rem'
                    background='linear-gradient(-45deg, #be185d, #ec4899, #db2777, #9d174d)'
                    backgroundSize='250% 250%'
                    animation={`${buttonFlow} 4.5s ease infinite`}
                    color='white'
                    fontSize='0.9375rem'
                    fontWeight='700'
                    borderRadius='xl'
                    transition='transform 0.2s ease, box-shadow 0.2s ease'
                    _hover={{
                        transform: 'translateY(-1px)',
                        boxShadow: '0 10px 22px -6px rgba(219, 39, 119, 0.55)',
                    }}
                    _active={{ transform: 'translateY(0px)' }}
                >
                    Sign in
                </Button>
            </Stack>
        </Box>
    )
}