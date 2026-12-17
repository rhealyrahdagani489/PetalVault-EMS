import { Badge, Box, Button, Flex, HStack, Text } from '@chakra-ui/react'
import { BiLogOut, BiShieldQuarter } from 'react-icons/bi'
import { useLocation, useNavigate } from 'react-router-dom'
import { signOutUser } from '@/utils/supabaseRest'

const NAV_ITEMS = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Employees', path: '/employees' },
    { label: 'Users', path: '/users' },
]

export default function Header() {
    const navigate = useNavigate()
    const { pathname } = useLocation()

    const handleLogout = async () => {
        await signOutUser()
        navigate('/login', { replace: true })
    }

    return (
        <Box
            as='header'
            w='100%'
            h='3.75rem'
            bg='#ffffff'
            borderBottom='1px solid'
            borderColor='#E2E0D8'
            boxShadow='0 4px 20px -4px rgba(61, 107, 89, 0.12)'
            position='sticky'
            top='0'
            zIndex='20'
            px={{ base: 4, md: 6 }}
        >
            <Flex justify='space-between' align='center' maxW='1280px' mx='auto' h='100%'>
                <HStack gap={{ base: 4, md: 8 }} h='100%'>
                    <HStack gap={2} cursor='pointer' onClick={() => navigate('/dashboard')}>
                        <Flex
                            w='2rem'
                            h='2rem'
                            align='center'
                            justify='center'
                            borderRadius='lg'
                            bg='#3D6B59'
                            color='white'
                            boxShadow='0 0 12px rgba(61, 107, 89, 0.28)'
                        >
                            <BiShieldQuarter size={18} />
                        </Flex>
                        <Text
                            fontFamily="'Plus Jakarta Sans', sans-serif"
                            fontWeight='700'
                            fontSize='0.95rem'
                            color='#24302A'
                            letterSpacing='-0.01em'
                        >
                            PetalVault
                        </Text>
                        <Badge
                            display={{ base: 'none', sm: 'inline-flex' }}
                            bg='#FCE8ED'
                            color='#9E3E56'
                            size='xs'
                            borderRadius='full'
                            px={2}
                            fontWeight='700'
                        >
                            EMS
                        </Badge>
                    </HStack>

                    <Flex h='100%' align='center' gap={{ base: 2, md: 5 }}>
                        {NAV_ITEMS.map((item) => {
                            const isActive = pathname === item.path
                            return (
                                <Button
                                    key={item.path}
                                    size='sm'
                                    variant='plain'
                                    h='100%'
                                    px={2}
                                    borderRadius='0'
                                    color={isActive ? '#2C5042' : '#5C6B63'}
                                    fontWeight={isActive ? '700' : '500'}
                                    onClick={() => navigate(item.path)}
                                    position='relative'
                                    _after={{
                                        content: '""',
                                        position: 'absolute',
                                        left: 0,
                                        bottom: 0,
                                        w: '100%',
                                        h: '2.5px',
                                        bg: '#3D6B59',
                                        transform: isActive ? 'scaleX(1)' : 'scaleX(0)',
                                        transformOrigin: 'left',
                                        transition: 'transform 0.2s ease-in-out',
                                    }}
                                    _hover={{
                                        color: '#2C5042',
                                        _after: { transform: 'scaleX(1)' },
                                    }}
                                >
                                    {item.label}
                                </Button>
                            )
                        })}
                    </Flex>
                </HStack>

                <Button
                    size='sm'
                    variant='outline'
                    borderColor='#F3C4D0'
                    color='#9E3E56'
                    bg='#FCE8ED'
                    _hover={{ bg: '#F4DCE2', borderColor: '#E5A8B8' }}
                    onClick={handleLogout}
                >
                    Log out <BiLogOut />
                </Button>
            </Flex>
        </Box>
    )
}