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
import { keyframes } from '@emotion/react'
import {
    LuArrowRight,
    LuBriefcase,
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

const gradientWave = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`

const floatBubble = keyframes`
  0%, 100% { transform: translate(0px, 0px) scale(1); }
  50% { transform: translate(12px, -14px) scale(1.08); }
`

const fadeSlideUp = keyframes`
  0% {
    opacity: 0;
    transform: translateY(14px);
  }
  100% {
    opacity: 1;
    transform: translateY(0px);
  }
`

const sageGlow = keyframes`
  0%, 100% {
    box-shadow: 0 10px 26px -10px rgba(61, 107, 89, 0.16), 0 0 0 1px rgba(226, 224, 216, 0.9);
  }
  50% {
    box-shadow: 0 14px 32px -8px rgba(44, 80, 66, 0.24), 0 0 0 1.5px rgba(61, 107, 89, 0.45);
  }
`

const pulseDot = keyframes`
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.45); opacity: 0.55; }
`

async function checkIsAdmin(): Promise<boolean> {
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
            .slice(0, 4)
    }, [employees])

    const adminCount = useMemo(() => users.filter((u) => u.is_admin).length, [users])
    const recentEmployees = useMemo(() => employees.slice(0, 5), [employees])

    const statCards = [
        {
            label: 'Total Employees',
            value: String(employees.length),
            sub: `${departmentBreakdown.length} active ${departmentBreakdown.length === 1 ? 'department' : 'departments'}`,
            icon: LuUsers,
            delay: '0.08s',
        },
        {
            label: 'System Accounts',
            value: String(users.length),
            sub: `${adminCount} ${adminCount === 1 ? 'administrator' : 'administrators'}`,
            icon: LuUserCheck,
            delay: '0.16s',
        },
        {
            label: 'Phone Encryption',
            value: 'AES / XOR',
            sub: 'Client-side key protection active',
            icon: LuLock,
            delay: '0.24s',
        },
        {
            label: 'Access Control',
            value: 'RBAC + RLS',
            sub: 'Supabase row-level policies enabled',
            icon: LuShieldCheck,
            delay: '0.32s',
        },
    ]

    return (
        <Stack w='100%' gap='1.25rem'>
            <Grid templateColumns={{ base: '1fr', xl: '1.15fr 1.85fr' }} gap='1.25rem'>
                {/* Left Column: Animated Botanical Hero Banner + Protection Highlights */}
                <Stack gap='1.25rem'>
                    <Box
                        background='linear-gradient(-45deg, #1f3b30, #2c5042, #3d6b59, #528570)'
                        backgroundSize='300% 300%'
                        animation={`${gradientWave} 9s ease infinite, ${fadeSlideUp} 0.45s ease-out both`}
                        color='white'
                        p={{ base: 5, md: 6 }}
                        borderRadius='2xl'
                        position='relative'
                        overflow='hidden'
                        boxShadow='0 18px 36px -14px rgba(44, 80, 66, 0.45)'
                    >
                        <Box
                            position='absolute'
                            top='-45px'
                            right='-35px'
                            w='150px'
                            h='150px'
                            borderRadius='full'
                            bg='rgba(244, 220, 226, 0.16)'
                            animation={`${floatBubble} 6s ease-in-out infinite`}
                            pointerEvents='none'
                        />
                        <Box
                            position='absolute'
                            bottom='-55px'
                            left='-25px'
                            w='130px'
                            h='130px'
                            borderRadius='full'
                            bg='rgba(255, 255, 255, 0.10)'
                            animation={`${floatBubble} 8s ease-in-out infinite`}
                            pointerEvents='none'
                        />

                        <Stack gap={4} position='relative' zIndex={1}>
                            <HStack gap={2} flexWrap='wrap'>
                                <Badge bg='rgba(255,255,255,0.18)' color='#F4DCE2' borderRadius='full' px={2.5} py={0.5}>
                                    <HStack gap={1.5}>
                                        <Box
                                            w='6px'
                                            h='6px'
                                            borderRadius='full'
                                            bg='#bbf7d0'
                                            animation={`${pulseDot} 2s ease-in-out infinite`}
                                        />
                                        <LuSparkles />
                                        <Text>PetalVault EMS</Text>
                                    </HStack>
                                </Badge>
                            </HStack>

                            <Stack gap={1.5}>
                                <Heading
                                    fontFamily="'Plus Jakarta Sans', sans-serif"
                                    fontSize={{ base: '1.35rem', md: '1.65rem' }}
                                    fontWeight='800'
                                    lineHeight='1.2'
                                >
                                    People &amp; Access Hub
                                </Heading>
                                <Text fontSize='0.875rem' color='#E6EFEA' lineHeight='1.55'>
                                    Track team records, manage user roles, and keep employee contact details protected.
                                </Text>
                            </Stack>

                            <Stack gap={2.5} pt={1}>
                                <Button
                                    size='sm'
                                    bg='#F4DCE2'
                                    color='#24302A'
                                    fontWeight='700'
                                    borderRadius='xl'
                                    transition='all 0.2s ease'
                                    _hover={{ bg: '#FFFFFF', transform: 'translateX(3px)' }}
                                    onClick={() => navigate('/employees')}
                                >
                                    <LuUserPlus /> Manage Employees
                                </Button>
                                {isAdmin && (
                                    <Button
                                        size='sm'
                                        variant='outline'
                                        borderColor='rgba(255,255,255,0.55)'
                                        color='white'
                                        fontWeight='600'
                                        borderRadius='xl'
                                        transition='all 0.2s ease'
                                        _hover={{ bg: 'rgba(255,255,255,0.14)', transform: 'translateX(3px)' }}
                                        onClick={() => navigate('/users')}
                                    >
                                        <LuUserCheck /> Manage Users
                                    </Button>
                                )}
                            </Stack>
                        </Stack>
                    </Box>

                    <Box
                        bg='#ffffff'
                        p={{ base: 4, md: 5 }}
                        borderRadius='2xl'
                        border='1px solid #E2E0D8'
                        animation={`${fadeSlideUp} 0.55s ease-out 0.12s both, ${sageGlow} 4.5s ease-in-out infinite`}
                    >
                        <Stack gap={3}>
                            <Heading fontSize='0.95rem' fontWeight='800' color='#24302A'>
                                Protection Highlights
                            </Heading>
                            {[
                                {
                                    title: 'Authenticated Session Guard',
                                    desc: 'Protected routes keep unauthenticated visitors on login.',
                                },
                                {
                                    title: 'Role-Based Access Control',
                                    desc: 'Admins see full columns & users; standard users have restricted views.',
                                },
                                {
                                    title: 'Field-Level Phone Encryption',
                                    desc: 'Phone numbers are encrypted before insert and update.',
                                },
                            ].map((item) => (
                                <HStack
                                    key={item.title}
                                    align='flex-start'
                                    gap={2.5}
                                    p={2.5}
                                    borderRadius='xl'
                                    bg='#F9F8F4'
                                    transition='transform 0.2s ease, background 0.2s ease'
                                    _hover={{ bg: '#EAF1ED', transform: 'translateX(4px)' }}
                                >
                                    <Box color='#3D6B59' mt='2px' flexShrink={0}>
                                        <LuShieldCheck />
                                    </Box>
                                    <Stack gap={0.5}>
                                        <Text fontSize='0.82rem' fontWeight='700' color='#24302A'>
                                            {item.title}
                                        </Text>
                                        <Text fontSize='0.76rem' color='#5C6B63'>
                                            {item.desc}
                                        </Text>
                                    </Stack>
                                </HStack>
                            ))}
                        </Stack>
                    </Box>
                </Stack>

                {/* Right Column: Staggered Metric Cards + Department Bars + Recent Directory */}
                <Stack gap='1.25rem'>
                    <Grid templateColumns={{ base: '1fr', sm: 'repeat(2, 1fr)' }} gap='1rem'>
                        {statCards.map((card) => {
                            const IconComponent = card.icon
                            return (
                                <Box
                                    key={card.label}
                                    bg='#ffffff'
                                    p={5}
                                    borderRadius='2xl'
                                    border='1px solid #E2E0D8'
                                    animation={`${fadeSlideUp} 0.5s ease-out ${card.delay} both, ${sageGlow} 4.2s ease-in-out infinite`}
                                    transition='transform 0.22s ease, box-shadow 0.22s ease'
                                    _hover={{
                                        transform: 'translateY(-4px)',
                                        boxShadow: '0 18px 34px -12px rgba(61, 107, 89, 0.24)',
                                    }}
                                >
                                    <Flex justify='space-between' align='flex-start'>
                                        <Stack gap={1}>
                                            <Text fontSize='0.75rem' fontWeight='700' color='#3D6B59' textTransform='uppercase' letterSpacing='0.05em'>
                                                {card.label}
                                            </Text>
                                            <Heading fontSize='1.65rem' fontWeight='800' color='#24302A'>
                                                {card.value}
                                            </Heading>
                                            <Text fontSize='0.78rem' color='#5C6B63'>
                                                {card.sub}
                                            </Text>
                                        </Stack>
                                        <Flex
                                            w='2.5rem'
                                            h='2.5rem'
                                            borderRadius='xl'
                                            bg='#EAF1ED'
                                            color='#3D6B59'
                                            align='center'
                                            justify='center'
                                            fontSize='1.15rem'
                                        >
                                            <IconComponent />
                                        </Flex>
                                    </Flex>
                                </Box>
                            )
                        })}
                    </Grid>

                    {/* Department Distribution Card */}
                    {departmentBreakdown.length > 0 && (
                        <Box
                            bg='#ffffff'
                            p={{ base: 4, md: 5 }}
                            borderRadius='2xl'
                            border='1px solid #E2E0D8'
                            animation={`${fadeSlideUp} 0.55s ease-out 0.36s both, ${sageGlow} 4.5s ease-in-out infinite`}
                        >
                            <Stack gap={3}>
                                <HStack justify='space-between'>
                                    <HStack gap={2}>
                                        <Box color='#3D6B59'>
                                            <LuBriefcase />
                                        </Box>
                                        <Heading fontSize='0.95rem' fontWeight='800' color='#24302A'>
                                            Department Distribution
                                        </Heading>
                                    </HStack>
                                    <Text fontSize='0.76rem' fontWeight='600' color='#3D6B59'>
                                        Top {departmentBreakdown.length} teams
                                    </Text>
                                </HStack>

                                <Stack gap={2.5}>
                                    {departmentBreakdown.map((dept) => (
                                        <Stack key={dept.name} gap={1}>
                                            <Flex justify='space-between' fontSize='0.8rem'>
                                                <Text fontWeight='700' color='#24302A'>
                                                    {dept.name}
                                                </Text>
                                                <Text fontWeight='600' color='#3D6B59'>
                                                    {dept.count} ({dept.percent}%)
                                                </Text>
                                            </Flex>
                                            <Box w='100%' h='8px' borderRadius='full' bg='#EAF1ED' overflow='hidden'>
                                                <Box
                                                    h='100%'
                                                    w={`${Math.max(dept.percent, 8)}%`}
                                                    borderRadius='full'
                                                    background='linear-gradient(90deg, #3D6B59, #77A491)'
                                                    transition='width 0.7s ease-out'
                                                />
                                            </Box>
                                        </Stack>
                                    ))}
                                </Stack>
                            </Stack>
                        </Box>
                    )}

                    {/* Recent Employee Directory Card */}
                    <Box
                        bg='#ffffff'
                        p={{ base: 4, md: 5 }}
                        borderRadius='2xl'
                        border='1px solid #E2E0D8'
                        animation={`${fadeSlideUp} 0.6s ease-out 0.42s both, ${sageGlow} 4.6s ease-in-out infinite`}
                        flex='1'
                    >
                        <Flex justify='space-between' align='center' mb={3.5}>
                            <Heading fontSize='1rem' fontWeight='800' color='#24302A'>
                                Recent Employee Directory
                            </Heading>
                            <Button
                                size='xs'
                                variant='ghost'
                                color='#3D6B59'
                                fontWeight='700'
                                _hover={{ bg: '#EAF1ED' }}
                                onClick={() => navigate('/employees')}
                            >
                                View all <LuArrowRight />
                            </Button>
                        </Flex>

                        {recentEmployees.length === 0 ? (
                            <Box
                                p={6}
                                borderRadius='xl'
                                bg='#F9F8F4'
                                border='1px dashed #CBD5CF'
                                textAlign='center'
                            >
                                <Text fontSize='0.85rem' color='#5C6B63' fontWeight='500'>
                                    No employee records found yet — click Manage Employees to add your first team member.
                                </Text>
                            </Box>
                        ) : (
                            <Stack gap={2.5}>
                                {recentEmployees.map((emp) => {
                                    const displayName = getEmpName(emp)
                                    const displayRole = getEmpRole(emp)
                                    const displayDept = getEmpDept(emp)
                                    return (
                                        <Flex
                                            key={emp.id}
                                            justify='space-between'
                                            align='center'
                                            p={3}
                                            borderRadius='xl'
                                            bg='#F9F8F4'
                                            border='1px solid #ECEAE2'
                                            transition='all 0.2s ease'
                                            _hover={{
                                                bg: '#EAF1ED',
                                                transform: 'translateX(4px)',
                                                borderColor: '#9FC0B2',
                                            }}
                                        >
                                            <HStack gap={3}>
                                                <Flex
                                                    w='2.25rem'
                                                    h='2.25rem'
                                                    borderRadius='full'
                                                    bg='#3D6B59'
                                                    color='white'
                                                    fontWeight='800'
                                                    fontSize='0.85rem'
                                                    align='center'
                                                    justify='center'
                                                    flexShrink={0}
                                                >
                                                    {displayName.charAt(0).toUpperCase()}
                                                </Flex>
                                                <Stack gap={0}>
                                                    <Text fontSize='0.86rem' fontWeight='700' color='#24302A'>
                                                        {displayName}
                                                    </Text>
                                                    <Text fontSize='0.75rem' color='#5C6B63'>
                                                        {displayRole}
                                                    </Text>
                                                </Stack>
                                            </HStack>

                                            <Badge bg='#FCE8ED' color='#9E3E56' borderRadius='full' px={2.5} py={0.5} fontSize='0.72rem'>
                                                {displayDept}
                                            </Badge>
                                        </Flex>
                                    )
                                })}
                            </Stack>
                        )}
                    </Box>
                </Stack>
            </Grid>
        </Stack>
    )
}