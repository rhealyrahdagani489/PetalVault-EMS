import { useState } from 'react'
import {
    Badge,
    Box,
    Button,
    Flex,
    Heading,
    HStack,
    IconButton,
    Stack,
    Text,
} from '@chakra-ui/react'
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
    LuLayoutDashboard,
    LuLogOut,
    LuMenu,
    LuSparkles,
    LuUserCheck,
    LuUsers,
    LuX,
} from 'react-icons/lu'
import { clearAuthSession, getAuthSession } from '@/utils/supabaseRest'

const BYPASS_AUTH = false

interface NavItem {
    label: string
    path: string
    icon: typeof LuLayoutDashboard
    adminOnly?: boolean
}

const NAV_ITEMS: NavItem[] = [
    { label: 'Overview', path: '/dashboard', icon: LuLayoutDashboard },
    { label: 'Directory', path: '/employees', icon: LuUsers },
    { label: 'Access & Roles', path: '/users', icon: LuUserCheck, adminOnly: true },
]

export default function ProtectedLayout() {
    const location = useLocation()
    const navigate = useNavigate()
    const [mobileOpen, setMobileOpen] = useState(false)

    const session = getAuthSession()

    if (!BYPASS_AUTH && !session?.access_token) {
        return <Navigate to='/login' replace state={{ from: location }} />
    }

    const userEmail = session?.user?.email ?? ''
    const isAdmin = Boolean(
        (session as { is_admin?: boolean; isAdmin?: boolean } | null)?.is_admin ??
            (session as { isAdmin?: boolean } | null)?.isAdmin
    )

    const visibleNavItems = NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin)

    const handleLogout = () => {
        clearAuthSession()
        setMobileOpen(false)
        navigate('/login', { replace: true })
    }

    const renderSidebarContent = () => (
        <Flex direction='column' justify='space-between' h='100%' p={5}>
            <Stack gap={6}>
                <HStack justify='space-between' align='center'>
                    <HStack gap={2.5}>
                        <Flex
                            w='38px'
                            h='38px'
                            borderRadius='xl'
                            bg='linear-gradient(135deg, #2C5042 0%, #3D6B59 100%)'
                            color='#F4DCE2'
                            align='center'
                            justify='center'
                            boxShadow='0 8px 18px -6px rgba(61, 107, 89, 0.38)'
                        >
                            <LuSparkles size={20} />
                        </Flex>
                        <Box>
                            <HStack gap={1.5}>
                                <Heading
                                    fontFamily="'Plus Jakarta Sans', sans-serif"
                                    size='md'
                                    fontWeight='800'
                                    color='#24302A'
                                    letterSpacing='-0.02em'
                                >
                                    PetalVault
                                </Heading>
                                <Badge
                                    bg='#FCE8ED'
                                    color='#9E3E56'
                                    borderRadius='full'
                                    px={2}
                                    fontSize='0.65rem'
                                    fontWeight='800'
                                >
                                    EMS
                                </Badge>
                            </HStack>
                            <Text fontSize='0.7rem' color='#5C6B63'>
                                Botanical Workspace
                            </Text>
                        </Box>
                    </HStack>

                    <IconButton
                        display={{ base: 'flex', lg: 'none' }}
                        aria-label='Close menu'
                        variant='ghost'
                        color='#24302A'
                        onClick={() => setMobileOpen(false)}
                    >
                        <LuX size={20} />
                    </IconButton>
                </HStack>

                <Stack gap={1.5}>
                    <Text
                        fontSize='0.7rem'
                        fontWeight='700'
                        textTransform='uppercase'
                        letterSpacing='0.08em'
                        color='#5C6B63'
                        px={3}
                        mb={1}
                    >
                        Navigation
                    </Text>
                    {visibleNavItems.map((item) => {
                        const Icon = item.icon
                        const isActive = location.pathname === item.path
                        return (
                            <Button
                                key={item.path}
                                onClick={() => {
                                    navigate(item.path)
                                    setMobileOpen(false)
                                }}
                                justifyContent='flex-start'
                                gap={3}
                                px={3.5}
                                py={2.5}
                                h='auto'
                                borderRadius='xl'
                                fontWeight={isActive ? '700' : '500'}
                                bg={isActive ? '#3D6B59' : 'transparent'}
                                color={isActive ? '#ffffff' : '#24302A'}
                                _hover={{
                                    bg: isActive ? '#2C5042' : '#EAF1ED',
                                    color: isActive ? '#ffffff' : '#24302A',
                                }}
                            >
                                <Icon size={18} />
                                <Text fontSize='0.875rem'>{item.label}</Text>
                            </Button>
                        )
                    })}
                </Stack>
            </Stack>

            <Stack
                gap={3}
                p={3.5}
                borderRadius='xl'
                bg='#F9F8F4'
                border='1px solid #E2E0D8'
            >
                <Box>
                    <Text fontSize='0.7rem' fontWeight='700' color='#3D6B59' textTransform='uppercase'>
                        {isAdmin ? 'Administrator' : 'Standard User'}
                    </Text>
                    <Text fontSize='0.8rem' fontWeight='600' color='#24302A' truncate>
                        {userEmail || 'Signed in user'}
                    </Text>
                </Box>

                <Button
                    size='sm'
                    variant='outline'
                    borderColor='#F3C4D0'
                    color='#9E3E56'
                    bg='#FCE8ED'
                    _hover={{ bg: '#F4DCE2', borderColor: '#E5A8B8' }}
                    onClick={handleLogout}
                >
                    <LuLogOut size={15} />
                    Log out
                </Button>
            </Stack>
        </Flex>
    )

    return (
        <Flex
            direction={{ base: 'column', lg: 'row' }}
            minH='100vh'
            w='100%'
            bg='#F9F8F4'
            color='#24302A'
        >
            <Box
                as='aside'
                display={{ base: 'none', lg: 'block' }}
                w='260px'
                flexShrink={0}
                bg='#ffffff'
                borderRight='1px solid #E2E0D8'
                position='sticky'
                top='0'
                h='100vh'
            >
                {renderSidebarContent()}
            </Box>

            <Flex
                as='header'
                display={{ base: 'flex', lg: 'none' }}
                align='center'
                justify='space-between'
                px={4}
                py={3}
                bg='#ffffff'
                borderBottom='1px solid #E2E0D8'
                position='sticky'
                top='0'
                zIndex={20}
            >
                <HStack gap={2}>
                    <Flex
                        w='32px'
                        h='32px'
                        borderRadius='lg'
                        bg='#3D6B59'
                        color='white'
                        align='center'
                        justify='center'
                    >
                        <LuSparkles size={16} />
                    </Flex>
                    <Heading
                        fontFamily="'Plus Jakarta Sans', sans-serif"
                        size='sm'
                        fontWeight='800'
                        color='#24302A'
                    >
                        PetalVault EMS
                    </Heading>
                </HStack>

                <IconButton
                    aria-label='Open menu'
                    variant='ghost'
                    color='#24302A'
                    onClick={() => setMobileOpen(true)}
                >
                    <LuMenu size={22} />
                </IconButton>
            </Flex>

            {mobileOpen && (
                <Box
                    position='fixed'
                    inset={0}
                    zIndex={40}
                    display={{ base: 'block', lg: 'none' }}
                >
                    <Box
                        position='fixed'
                        inset={0}
                        bg='rgba(36, 48, 42, 0.35)'
                        onClick={() => setMobileOpen(false)}
                    />
                    <Box
                        position='fixed'
                        top={0}
                        left={0}
                        bottom={0}
                        w='260px'
                        bg='#ffffff'
                        borderRight='1px solid #E2E0D8'
                        zIndex={45}
                    >
                        {renderSidebarContent()}
                    </Box>
                </Box>
            )}

            <Box as='main' flex='1' w='100%' p={{ base: 4, sm: 6, lg: 8 }}>
                <Box maxW='1200px' mx='auto'>
                    <Outlet />
                </Box>
            </Box>
        </Flex>
    )
}