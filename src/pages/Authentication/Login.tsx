import { useState, type FormEvent } from 'react'
import {
  Box,
  Button,
  Flex,
  Heading,
  Input,
  Stack,
  Text,
} from '@chakra-ui/react'
import { useNavigate } from 'react-router-dom'
import * as supabaseRest from '@/utils/supabaseRest'

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setErrorMsg('')
    setLoading(true)

    try {
      const normalizedEmail = email.trim().toLowerCase()
      const baseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)
        ?.trim()
        .replace(/\/+$/, '')
      const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim()

      if (!baseUrl || !anonKey) {
        setErrorMsg('Missing Supabase environment variables.')
        return
      }

      const authRes = await fetch(`${baseUrl}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: {
          apikey: anonKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: normalizedEmail,
          password,
        }),
      })

      const authData = (await authRes.json()) as {
        access_token?: string
        refresh_token?: string
        user?: {
          id?: string
          email?: string
          user_metadata?: { is_admin?: boolean }
        }
        error_description?: string
        msg?: string
      }

      if (!authRes.ok || !authData.access_token) {
        setErrorMsg(
          authData.error_description ||
            authData.msg ||
            'Invalid email or password.'
        )
        return
      }

      const userEmail = authData.user?.email ?? normalizedEmail
      let isAdmin =
        Boolean(authData.user?.user_metadata?.is_admin) ||
        userEmail === 'admin@petalvault.app'

      const profileRes = await fetch(
        `${baseUrl}/rest/v1/ems-users?email=ilike.${encodeURIComponent(userEmail)}&select=is_admin`,
        {
          headers: {
            apikey: anonKey,
            Authorization: `Bearer ${authData.access_token}`,
          },
        }
      )
      if (profileRes.ok) {
        const rows = (await profileRes.json()) as Array<{ is_admin?: boolean }>
        if (rows[0] && typeof rows[0].is_admin === 'boolean') {
          isAdmin = rows[0].is_admin
        }
      }

      const restAny = supabaseRest as Record<string, unknown>
      if (typeof restAny.setAuthSession === 'function') {
        ;(restAny.setAuthSession as (session: unknown) => void)({
          access_token: authData.access_token,
          refresh_token: authData.refresh_token,
          user: {
            id: authData.user?.id,
            email: userEmail,
            is_admin: isAdmin,
          },
        })
      }

      navigate('/dashboard')
    } catch {
      setErrorMsg('Unable to sign in right now. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Flex minH='100vh' bg='#F9F8F4' direction={{ base: 'column', lg: 'row' }}>
      <Flex
        flex={{ base: 'none', lg: '1' }}
        bgGradient='to-br'
        gradientFrom='#3D6B59'
        gradientTo='#244236'
        color='white'
        p={{ base: 8, md: 12, lg: 16 }}
        direction='column'
        justify='space-between'
      >
        <Flex align='center' gap={3}>
          <Flex
            w='42px'
            h='42px'
            borderRadius='xl'
            bg='#F4DCE2'
            color='#24302A'
            align='center'
            justify='center'
            fontWeight='800'
            fontSize='lg'
          >
            PV
          </Flex>
          <Box>
            <Text
              fontFamily="'Plus Jakarta Sans', sans-serif"
              fontWeight='700'
              fontSize='lg'
              letterSpacing='-0.01em'
            >
              PetalVault EMS
            </Text>
            <Text fontSize='xs' color='#D6E4DC'>
              Employee Management System
            </Text>
          </Box>
        </Flex>

        <Box my={{ base: 10, lg: 0 }} maxW='440px'>
          <Box
            display='inline-block'
            px={3}
            py={1}
            mb={4}
            borderRadius='full'
            bg='whiteAlpha.200'
            color='#F4DCE2'
            fontSize='xs'
            fontWeight='600'
          >
            Botanical Workspace • Role-Protected Access
          </Box>
          <Heading
            as='h1'
            fontFamily="'Plus Jakarta Sans', sans-serif"
            fontSize={{ base: '2xl', md: '4xl' }}
            lineHeight='1.15'
            mb={4}
          >
            Calm, structured employee records at your fingertips.
          </Heading>
          <Text color='#DCE8E1' fontSize={{ base: 'sm', md: 'md' }} lineHeight='1.65'>
            Sign in to manage staff directories, role permissions, and protected
            employee contact records cleanly.
          </Text>
        </Box>

        <Text fontSize='xs' color='#C4D6CC'>
          PetalVault EMS • Protected Session Workspace
        </Text>
      </Flex>

      <Flex
        flex={{ base: '1', lg: '1' }}
        align='center'
        justify='center'
        p={{ base: 6, sm: 10 }}
      >
        <Box
          w='full'
          maxW='420px'
          bg='white'
          border='1px solid'
          borderColor='#E2E0D8'
          borderRadius='2xl'
          p={{ base: 6, sm: 8 }}
          boxShadow='0 10px 30px rgba(36, 48, 42, 0.06)'
        >
          <Box mb={6}>
            <Heading
              as='h2'
              fontFamily="'Plus Jakarta Sans', sans-serif"
              size='lg'
              color='#24302A'
              mb={1}
            >
              Welcome back
            </Heading>
            <Text fontSize='sm' color='#5C6B63'>
              Enter your account credentials to continue.
            </Text>
          </Box>

          <form onSubmit={handleSubmit}>
            <Stack gap={4}>
              <Box>
                <Text fontSize='sm' fontWeight='600' color='#24302A' mb={1.5}>
                  Email Address
                </Text>
                <Input
                  type='email'
                  placeholder='name@petalvault.com'
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  h='44px'
                  borderRadius='xl'
                  borderColor='#D8D5CB'
                  bg='#FCFBF8'
                  color='#24302A'
                  _focus={{
                    borderColor: '#3D6B59',
                    boxShadow: '0 0 0 1px #3D6B59',
                    bg: 'white',
                  }}
                />
              </Box>

              <Box>
                <Text fontSize='sm' fontWeight='600' color='#24302A' mb={1.5}>
                  Password
                </Text>
                <Input
                  type='password'
                  placeholder='Enter your password'
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  h='44px'
                  borderRadius='xl'
                  borderColor='#D8D5CB'
                  bg='#FCFBF8'
                  color='#24302A'
                  _focus={{
                    borderColor: '#3D6B59',
                    boxShadow: '0 0 0 1px #3D6B59',
                    bg: 'white',
                  }}
                />
              </Box>

              {errorMsg && (
                <Box
                  px={3.5}
                  py={2.5}
                  borderRadius='xl'
                  bg='#FCE8ED'
                  border='1px solid #F3C4D0'
                  color='#9E3E56'
                  fontSize='sm'
                >
                  {errorMsg}
                </Box>
              )}

              <Button
                type='submit'
                loading={loading}
                h='44px'
                mt={1}
                borderRadius='xl'
                bg='#3D6B59'
                color='white'
                fontWeight='600'
                _hover={{ bg: '#2C5042' }}
              >
                Sign In
              </Button>
            </Stack>
          </form>
        </Box>
      </Flex>
    </Flex>
  )
}