import { useEffect, useMemo, useState } from 'react'
import {
  Badge,
  Box,
  Button,
  Flex,
  Grid,
  Heading,
  HStack,
  Stack,
  Text,
} from '@chakra-ui/react'
import {
  LuArrowRight,
  LuBuilding2,
  LuLock,
  LuShieldCheck,
  LuSparkles,
  LuUserCheck,
  LuUserPlus,
  LuUsers,
} from 'react-icons/lu'
import { useNavigate } from 'react-router-dom'
import { useEmployees } from '@/hooks/useEmployees'
import { useUsers } from '@/hooks/useUsers'
import { getAuthSession } from '@/utils/supabaseRest'

async function checkIsAdmin(): Promise<boolean> {
  const session = getAuthSession()
  const email = session?.user?.email
  if (!email) return false

  const baseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)
    ?.trim()
    .replace(/\/+$/, '')
  const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim()
  if (!baseUrl || !anonKey) return false

  try {
    const token =
      session?.access_token && !session.access_token.startsWith('local_token_')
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

const getEmpRecord = (emp: unknown) => emp as Record<string, unknown>

const getEmpName = (emp: unknown) => {
  const rec = getEmpRecord(emp)
  const fullName = typeof rec.full_name === 'string' ? rec.full_name.trim() : ''
  if (fullName) return fullName
  const first = typeof rec.f_name === 'string' ? rec.f_name.trim() : ''
  const last = typeof rec.l_name === 'string' ? rec.l_name.trim() : ''
  const combined = `${first} ${last}`.trim()
  return combined || 'Team Member'
}

const getEmpRole = (emp: unknown) => {
  const rec = getEmpRecord(emp)
  const roleVal = rec.position ?? rec.role ?? rec.job_title
  return typeof roleVal === 'string' && roleVal.trim() ? roleVal.trim() : 'Team Member'
}

const getEmpDept = (emp: unknown) => {
  const rec = getEmpRecord(emp)
  const deptVal = rec.department ?? rec.dept
  return typeof deptVal === 'string' && deptVal.trim() ? deptVal.trim() : 'General'
}

export default function Dashboard() {
  const navigate = useNavigate()
  const { employees } = useEmployees()
  const { users } = useUsers()
  const [isAdmin, setIsAdmin] = useState(false)
  const session = getAuthSession()
  const userEmail = session?.user?.email || 'team@petalvault.app'

  useEffect(() => {
    let active = true
    checkIsAdmin().then((admin) => {
      if (active) setIsAdmin(admin)
    })
    return () => {
      active = false
    }
  }, [])

  const departmentBreakdown = useMemo(() => {
    const counts = new Map<string, number>()
    employees.forEach((emp) => {
      const dept = getEmpDept(emp)
      counts.set(dept, (counts.get(dept) || 0) + 1)
    })
    return Array.from(counts.entries())
      .map(([name, count]) => ({
        name,
        count,
        percent: employees.length ? Math.round((count / employees.length) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)
  }, [employees])

  const adminCount = useMemo(() => users.filter((u) => u.is_admin).length, [users])
  const recentEmployees = useMemo(() => employees.slice(0, 6), [employees])

  const metrics = [
    {
      label: 'Total Workforce',
      value: String(employees.length),
      meta: `${departmentBreakdown.length} active ${departmentBreakdown.length === 1 ? 'unit' : 'units'}`,
      accent: '#3D6B59',
      icon: LuUsers,
    },
    {
      label: 'Portal Accounts',
      value: String(users.length),
      meta: `${adminCount} ${adminCount === 1 ? 'admin' : 'admins'} active`,
      accent: '#9E3E56',
      icon: LuUserCheck,
    },
    {
      label: 'Data Protection',
      value: 'AES / XOR',
      meta: 'Phone encryption enabled',
      accent: '#528570',
      icon: LuLock,
    },
    {
      label: 'Access Policy',
      value: 'RBAC + RLS',
      meta: 'Row-level security live',
      accent: '#2C5042',
      icon: LuShieldCheck,
    },
  ]

  return (
    <Stack w='100%' gap={5}>
      <Flex
        direction={{ base: 'column', md: 'row' }}
        justify='space-between'
        align={{ base: 'flex-start', md: 'center' }}
        gap={4}
        bg='#FFFFFF'
        border='1px solid #E2E0D8'
        borderRadius='2xl'
        px={{ base: 5, md: 7 }}
        py={{ base: 5, md: 6 }}
        boxShadow='0 8px 24px -16px rgba(36, 48, 42, 0.2)'
      >
        <Stack gap={1.5}>
          <HStack gap={2} flexWrap='wrap'>
            <Badge
              bg='#EAF1ED'
              color='#2C5042'
              borderRadius='full'
              px={2.5}
              py={0.5}
              fontSize='0.7rem'
              fontWeight='700'
            >
              <HStack gap={1.5}>
                <LuSparkles />
                <Text>PetalVault Overview</Text>
              </HStack>
            </Badge>
            <Badge
              bg='#FCE8ED'
              color='#9E3E56'
              borderRadius='full'
              px={2.5}
              py={0.5}
              fontSize='0.7rem'
              fontWeight='700'
            >
              {isAdmin ? 'Administrator' : 'Standard Access'}
            </Badge>
          </HStack>
          <Heading
            fontFamily="'Plus Jakarta Sans', sans-serif"
            fontSize={{ base: '1.35rem', md: '1.7rem' }}
            fontWeight='800'
            color='#24302A'
          >
            Workforce Command Center
          </Heading>
          <Text fontSize='0.84rem' color='#5C6B63'>
            Signed in as {userEmail} • Manage employee records, roles, and protected contact fields.
          </Text>
        </Stack>

        <HStack gap={2.5} flexWrap='wrap'>
          <Button
            size='sm'
            bg='#3D6B59'
            color='white'
            borderRadius='xl'
            px={4}
            fontWeight='700'
            _hover={{ bg: '#2C5042' }}
            onClick={() => navigate('/employees')}
          >
            <LuUserPlus /> Directory
          </Button>
          {isAdmin && (
            <Button
              size='sm'
              bg='#F4DCE2'
              color='#24302A'
              borderRadius='xl'
              px={4}
              fontWeight='700'
              _hover={{ bg: '#EBC8D1' }}
              onClick={() => navigate('/users')}
            >
              <LuUserCheck /> Users
            </Button>
          )}
        </HStack>
      </Flex>

      <Grid
        templateColumns={{ base: '1fr', sm: 'repeat(2, 1fr)', xl: 'repeat(4, 1fr)' }}
        gap={4}
      >
        {metrics.map((metric) => {
          const IconComponent = metric.icon
          return (
            <Box
              key={metric.label}
              bg='#FFFFFF'
              border='1px solid #E2E0D8'
              borderLeft='4px solid'
              borderLeftColor={metric.accent}
              borderRadius='xl'
              px={5}
              py={4}
              transition='transform 0.2s ease, box-shadow 0.2s ease'
              _hover={{
                transform: 'translateY(-2px)',
                boxShadow: '0 10px 22px -12px rgba(36, 48, 42, 0.22)',
              }}
            >
              <Flex justify='space-between' align='center' mb={2}>
                <Text
                  fontSize='0.72rem'
                  fontWeight='700'
                  color='#5C6B63'
                  textTransform='uppercase'
                  letterSpacing='0.06em'
                >
                  {metric.label}
                </Text>
                <Box color={metric.accent} fontSize='1.05rem'>
                  <IconComponent />
                </Box>
              </Flex>
              <Heading
                fontFamily="'Plus Jakarta Sans', sans-serif"
                fontSize='1.55rem'
                fontWeight='800'
                color='#24302A'
                mb={0.5}
              >
                {metric.value}
              </Heading>
              <Text fontSize='0.76rem' color='#5C6B63'>
                {metric.meta}
              </Text>
            </Box>
          )
        })}
      </Grid>

      <Grid templateColumns={{ base: '1fr', xl: '1.5fr 1fr 1fr' }} gap={5} alignItems='start'>
        <Box
          bg='#FFFFFF'
          border='1px solid #E2E0D8'
          borderRadius='2xl'
          p={{ base: 4, md: 5 }}
        >
          <Flex justify='space-between' align='center' mb={4}>
            <Stack gap={0}>
              <Heading fontSize='1rem' fontWeight='800' color='#24302A'>
                Team Directory Snapshot
              </Heading>
              <Text fontSize='0.75rem' color='#5C6B63'>
                Latest records from your database
              </Text>
            </Stack>
            <Button
              size='xs'
              variant='outline'
              borderColor='#D8D5CB'
              color='#3D6B59'
              borderRadius='lg'
              _hover={{ bg: '#EAF1ED' }}
              onClick={() => navigate('/employees')}
            >
              Open <LuArrowRight />
            </Button>
          </Flex>

          {recentEmployees.length === 0 ? (
            <Box
              p={7}
              borderRadius='xl'
              bg='#F9F8F4'
              border='1px dashed #CBD5CF'
              textAlign='center'
            >
              <Text fontSize='0.85rem' color='#5C6B63' mb={3}>
                No employees added yet. Add your first team member to populate this snapshot.
              </Text>
              <Button
                size='xs'
                bg='#3D6B59'
                color='white'
                borderRadius='lg'
                onClick={() => navigate('/employees')}
              >
                Add Employee
              </Button>
            </Box>
          ) : (
            <Stack gap={2}>
              {recentEmployees.map((emp) => {
                const displayName = getEmpName(emp)
                const displayRole = getEmpRole(emp)
                const displayDept = getEmpDept(emp)
                return (
                  <Flex
                    key={emp.id}
                    justify='space-between'
                    align='center'
                    px={3.5}
                    py={2.5}
                    borderRadius='xl'
                    bg='#FCFBF8'
                    border='1px solid #ECEAE2'
                    transition='background 0.2s ease'
                    _hover={{ bg: '#EAF1ED' }}
                  >
                    <HStack gap={3}>
                      <Flex
                        w='2rem'
                        h='2rem'
                        borderRadius='lg'
                        bg='#F4DCE2'
                        color='#24302A'
                        fontWeight='800'
                        fontSize='0.8rem'
                        align='center'
                        justify='center'
                        flexShrink={0}
                      >
                        {displayName.charAt(0).toUpperCase()}
                      </Flex>
                      <Stack gap={0}>
                        <Text fontSize='0.84rem' fontWeight='700' color='#24302A'>
                          {displayName}
                        </Text>
                        <Text fontSize='0.72rem' color='#5C6B63'>
                          {displayRole}
                        </Text>
                      </Stack>
                    </HStack>

                    <Badge
                      bg='#EAF1ED'
                      color='#2C5042'
                      borderRadius='md'
                      px={2}
                      py={0.5}
                      fontSize='0.7rem'
                      fontWeight='600'
                    >
                      {displayDept}
                    </Badge>
                  </Flex>
                )
              })}
            </Stack>
          )}
        </Box>

        <Box
          bg='#FFFFFF'
          border='1px solid #E2E0D8'
          borderRadius='2xl'
          p={{ base: 4, md: 5 }}
        >
          <HStack gap={2} mb={4}>
            <Box color='#3D6B59'>
              <LuBuilding2 />
            </Box>
            <Stack gap={0}>
              <Heading fontSize='1rem' fontWeight='800' color='#24302A'>
                Department Mix
              </Heading>
              <Text fontSize='0.75rem' color='#5C6B63'>
                Headcount by team
              </Text>
            </Stack>
          </HStack>

          {departmentBreakdown.length === 0 ? (
            <Box p={5} borderRadius='xl' bg='#F9F8F4' textAlign='center'>
              <Text fontSize='0.8rem' color='#5C6B63'>
                Department stats appear once employee records exist.
              </Text>
            </Box>
          ) : (
            <Stack gap={3}>
              {departmentBreakdown.map((dept) => (
                <Stack key={dept.name} gap={1}>
                  <Flex justify='space-between' fontSize='0.8rem'>
                    <Text fontWeight='700' color='#24302A'>
                      {dept.name}
                    </Text>
                    <Text fontWeight='700' color='#3D6B59'>
                      {dept.count} ({dept.percent}%)
                    </Text>
                  </Flex>
                  <Box w='100%' h='7px' borderRadius='full' bg='#F4DCE2' overflow='hidden'>
                    <Box
                      h='100%'
                      w={`${Math.max(dept.percent, 8)}%`}
                      borderRadius='full'
                      bg='#3D6B59'
                    />
                  </Box>
                </Stack>
              ))}
            </Stack>
          )}
        </Box>

        <Box
          bg='#FFFFFF'
          border='1px solid #E2E0D8'
          borderRadius='2xl'
          p={{ base: 4, md: 5 }}
        >
          <HStack gap={2} mb={4}>
            <Box color='#9E3E56'>
              <LuShieldCheck />
            </Box>
            <Stack gap={0}>
              <Heading fontSize='1rem' fontWeight='800' color='#24302A'>
                Security Posture
              </Heading>
              <Text fontSize='0.75rem' color='#5C6B63'>
                Active workspace safeguards
              </Text>
            </Stack>
          </HStack>

          <Stack gap={2.5}>
            {[
              {
                title: 'Session Guard',
                desc: 'Protected routes redirect unauthenticated requests to login.',
              },
              {
                title: 'Role Enforcement',
                desc: 'Admin and standard permissions control users and columns.',
              },
              {
                title: 'Encrypted Contacts',
                desc: 'Phone fields are encrypted before database writes.',
              },
            ].map((item) => (
              <Box
                key={item.title}
                p={3}
                borderRadius='xl'
                bg='#F9F8F4'
                border='1px solid #ECEAE2'
              >
                <Text fontSize='0.8rem' fontWeight='700' color='#24302A' mb={0.5}>
                  {item.title}
                </Text>
                <Text fontSize='0.73rem' color='#5C6B63'>
                  {item.desc}
                </Text>
              </Box>
            ))}
          </Stack>
        </Box>
      </Grid>
    </Stack>
  )
}