import { CommunityTemplate } from '../types/communities.types.ts';

/**
 * 10 Community Templates according to reference:
 * Colors strictly applied as instructed:
 * 1. اصدقاء من الانترنت (Internet Friends) -> أزرق (#1d70b8)
 * 2. أصدقاء حقيقيين IRL (Real Friends IRL) -> بني (#795548)
 * 3. لعب الأدوار (Roleplay) -> وردي/فوشيا (#d81b60)
 * 4. منتدى ذو اهتمام (Topic / Interest) -> أخضر (#2e7d32)
 * 5. مجموعة محبي الألعاب (Gamers Group) -> أصفر/ذهبي (#f59e0b)
 * 6. مجموعة المدرسة (School Group) -> أزرق نيلي غامق (#1a237e)
 * 7. منتدى الفن (Art Community) -> برتقالي (#ea580c)
 * 8. مؤسسة (Organization) -> أحمر عنابي (#881337)
 * 9. المؤثر (Influencer) -> بنفسجي (#7e22ce)
 * 10. مخصص (Custom) -> أخضر تركوازي غامق (#0f766e)
 */
export const COMMUNITY_TEMPLATES: CommunityTemplate[] = [
  {
    id: 'internet_friends',
    nameKey: 'templateInternetFriends',
    descKey: 'templateInternetFriendsDesc',
    detailsKey: 'templateInternetFriendsDetails',
    pointsKeys: [
      'templateInternetFriendsPoint1',
      'templateInternetFriendsPoint2',
      'templateInternetFriendsPoint3',
    ],
    emoji: '🌐',
    bgColor: 'bg-[#1d70b8]', // Blue
    iconColor: '#ffffff',
  },
  {
    id: 'real_friends_irl',
    nameKey: 'templateRealFriends',
    descKey: 'templateRealFriendsDesc',
    detailsKey: 'templateRealFriendsDetails',
    pointsKeys: [
      'templateRealFriendsPoint1',
      'templateRealFriendsPoint2',
    ],
    emoji: '👥',
    bgColor: 'bg-[#795548]', // Brown
    iconColor: '#ffffff',
  },
  {
    id: 'roleplay',
    nameKey: 'templateRoleplay',
    descKey: 'templateRoleplayDesc',
    detailsKey: 'templateRoleplayDetails',
    pointsKeys: [
      'templateRoleplayPoint1',
      'templateRoleplayPoint2',
      'templateRoleplayPoint3',
    ],
    emoji: '🎭',
    bgColor: 'bg-[#d81b60]', // Pink / Fuchsia
    iconColor: '#ffffff',
  },
  {
    id: 'topic_interest',
    nameKey: 'templateTopicInterest',
    descKey: 'templateTopicInterestDesc',
    detailsKey: 'templateTopicInterestDetails',
    pointsKeys: [
      'templateTopicInterestPoint1',
      'templateTopicInterestPoint2',
      'templateTopicInterestPoint3',
    ],
    emoji: '💡',
    bgColor: 'bg-[#2e7d32]', // Green
    iconColor: '#ffffff',
  },
  {
    id: 'gamers_group',
    nameKey: 'templateGamersGroup',
    descKey: 'templateGamersGroupDesc',
    detailsKey: 'templateGamersGroupDetails',
    pointsKeys: [
      'templateGamersGroupPoint1',
      'templateGamersGroupPoint2',
      'templateGamersGroupPoint3',
    ],
    emoji: '🎮',
    bgColor: 'bg-[#d97706]', // Yellow / Amber / Gold
    iconColor: '#ffffff',
  },
  {
    id: 'school_group',
    nameKey: 'templateSchoolGroup',
    descKey: 'templateSchoolGroupDesc',
    detailsKey: 'templateSchoolGroupDetails',
    pointsKeys: [
      'templateSchoolGroupPoint1',
      'templateSchoolGroupPoint2',
    ],
    emoji: '🏫',
    bgColor: 'bg-[#1a237e]', // Deep Indigo Blue
    iconColor: '#ffffff',
  },
  {
    id: 'art_community',
    nameKey: 'templateArtCommunity',
    descKey: 'templateArtCommunityDesc',
    detailsKey: 'templateArtCommunityDetails',
    pointsKeys: [
      'templateArtCommunityPoint1',
      'templateArtCommunityPoint2',
      'templateArtCommunityPoint3',
    ],
    emoji: '🎨',
    bgColor: 'bg-[#ea580c]', // Orange
    iconColor: '#ffffff',
  },
  {
    id: 'organization',
    nameKey: 'templateOrganization',
    descKey: 'templateOrganizationDesc',
    detailsKey: 'templateOrganizationDetails',
    pointsKeys: [
      'templateOrganizationPoint1',
      'templateOrganizationPoint2',
    ],
    emoji: '🏛️',
    bgColor: 'bg-[#881337]', // Burgundy / Deep Maroon Red
    iconColor: '#ffffff',
  },
  {
    id: 'influencer',
    nameKey: 'templateInfluencer',
    descKey: 'templateInfluencerDesc',
    detailsKey: 'templateInfluencerDetails',
    pointsKeys: [
      'templateInfluencerPoint1',
      'templateInfluencerPoint2',
      'templateInfluencerPoint3',
    ],
    emoji: '⭐',
    bgColor: 'bg-[#7e22ce]', // Purple
    iconColor: '#ffffff',
  },
  {
    id: 'custom',
    nameKey: 'templateCustom',
    descKey: 'templateCustomDesc',
    detailsKey: 'templateCustomDetails',
    pointsKeys: [
      'templateCustomPoint1',
      'templateCustomPoint2',
    ],
    emoji: '✨',
    bgColor: 'bg-[#0f766e]', // Dark Teal Green
    iconColor: '#ffffff',
  },
];
