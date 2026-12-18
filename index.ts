import kfcHeroBannerPhoto from './kfc_hero_banner_1797183101086.jpg';
import kfcBucketFeastPhoto from './kfc_bucket_feast_1797183100861.jpg';
import kfcZingerBurgerPhoto from './kfc_zinger_burger_1797183101191.jpg';
import kfcHotWingsBoxPhoto from './kfc_hot_wings_box_1797183103505.jpg';
import kfcRestaurantStorefrontPhoto from './kfc_restaurant_storefront_1797183102220.jpg';
import kfcAuthInteriorPhoto from './kfc_auth_interior_1797183101899.jpg';
import playAkadegeJetPhoto from './play_akadege_jet_1797436308822.jpg';
import playCardsTablePhoto from './play_cards_table_1797436308571.jpg';
import playLuckyWheelPhoto from './play_lucky_wheel_1797436308083.jpg';
import playGoldenBucketPhoto from './play_golden_bucket_1797436308626.jpg';
import playDiceCoinPhoto from './play_dice_coin_1797436308979.jpg';
import playMinesPlinkoPhoto from './play_mines_plinko_1797436310412.jpg';
import kfcBillingHubPhoto from './kfc_billing_hub_1797436823584.jpg';
import kfcWithdrawHubPhoto from './kfc_withdraw_hub_1797436823502.jpg';
import kfcDepositKioskPhoto from './kfc_deposit_kiosk_1797436826001.jpg';
import kfcTeamPartnersPhoto from './kfc_team_partners_1797436825406.jpg';
import kfcProfileVipPhoto from './kfc_profile_vip_1797436824401.jpg';
import kfcKitchenAutoPhoto from './kfc_kitchen_auto_1797436825122.jpg';
import kfcCheckinBayPhoto from './kfc_checkin_bay_1797569284176.jpg';

const svgUri = (svg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;

// Signature KFC crimson red, white & charcoal bucket crest emblem
export const kfcBrandLogo = svgUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <rect width="120" height="120" rx="28" fill="#E4002B"/>
  <rect x="14" y="14" width="92" height="92" rx="20" fill="#FFFFFF"/>
  <rect x="24" y="20" width="16" height="80" rx="4" fill="#E4002B"/>
  <rect x="52" y="20" width="16" height="80" rx="4" fill="#141414"/>
  <rect x="80" y="20" width="16" height="80" rx="4" fill="#E4002B"/>
  <rect x="20" y="42" width="80" height="36" rx="10" fill="#141414" stroke="#FFFFFF" stroke-width="3"/>
  <text x="60" y="67" text-anchor="middle" font-family="Arial Black, Impact, sans-serif" font-weight="900" font-size="25" letter-spacing="2" fill="#FFFFFF">KFC</text>
</svg>
`);

// Primary photographic slots across Home, Login, Register, Wallet/Billing, Support
export const kfcHeroBanner = kfcHeroBannerPhoto;
export const kfcAuthBackdrop = kfcAuthInteriorPhoto;
export const kfcRegisterBay = kfcRestaurantStorefrontPhoto;
export const kfcRegisterSlides: string[] = [
  kfcRestaurantStorefrontPhoto,
  kfcHeroBannerPhoto,
  kfcBucketFeastPhoto,
  kfcZingerBurgerPhoto,
  kfcHotWingsBoxPhoto,
  kfcAuthInteriorPhoto,
];
export const kfcSupportDesk = kfcAuthInteriorPhoto;
export const kfcWalletCommerceHub = kfcRestaurantStorefrontPhoto;

// 10 KFC Kitchen, Bucket, Burger & Restaurant VIP product photographs
export const kfcVip1Zinger = kfcZingerBurgerPhoto;
export const kfcVip2HotWings = kfcHotWingsBoxPhoto;
export const kfcVip3BucketFeast = kfcBucketFeastPhoto;
export const kfcVip4DeliveryFleet = kfcRestaurantStorefrontPhoto;
export const kfcVip5OrderKiosk = kfcAuthInteriorPhoto;
export const kfcVip6PartyBucket = kfcHeroBannerPhoto;
export const kfcVip7DriveThru = kfcRestaurantStorefrontPhoto;
export const kfcVip8UrbanLounge = kfcAuthInteriorPhoto;
export const kfcVip9RegionalKitchen = kfcBucketFeastPhoto;
export const kfcVip10Flagship = kfcHeroBannerPhoto;

// Showcase photography for secondary views, bonuses & modals
export const kfcMineLounge = kfcProfileVipPhoto;
export const kfcRechargeKiosk = kfcDepositKioskPhoto;
export const kfcTeamFleet = kfcTeamPartnersPhoto;
export const kfcTasksHub = kfcKitchenAutoPhoto;
export const kfcAboutHq = kfcRestaurantStorefrontPhoto;
export const kfcWithdrawVault = kfcWithdrawHubPhoto;
export const kfcBillingHub = kfcBillingHubPhoto;
export const kfcDepositKiosk = kfcDepositKioskPhoto;
export const kfcTeamPartners = kfcTeamPartnersPhoto;
export const kfcProfileVip = kfcProfileVipPhoto;
export const kfcKitchenAuto = kfcKitchenAutoPhoto;

// Bonus, Voucher, Check-in, Lucky Wheel, FAQ & App Download photos
export const kfcWelcomeArrival = kfcBucketFeastPhoto;
export const kfcRedemptionCard = kfcHotWingsBoxPhoto;
export const kfcCheckinBay = kfcCheckinBayPhoto;
export const kfcLuckyWheelHero = kfcHeroBannerPhoto;
export const kfcFaqGuideHero = kfcAuthInteriorPhoto;
export const kfcDownloadAppHero = kfcRestaurantStorefrontPhoto;
export const kfcEmptyUnitsHero = kfcBucketFeastPhoto;

// Play Room custom luxury arcade game artworks & SVG emblems
export const kfcPlayAkadegeJet = playAkadegeJetPhoto;
export const kfcPlayCardsTable = playCardsTablePhoto;
export const kfcPlayLuckyWheel = playLuckyWheelPhoto;
export const kfcPlayGoldenBucket = playGoldenBucketPhoto;
export const kfcPlayDiceCoin = playDiceCoinPhoto;
export const kfcPlayMinesPlinko = playMinesPlinkoPhoto;

export const kfcPlayCoinEmblem = svgUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200">
  <defs>
    <radialGradient id="cg" cx="50%" cy="45%" r="60%">
      <stop offset="0%" stop-color="#3f1d24"/>
      <stop offset="100%" stop-color="#111113"/>
    </radialGradient>
    <linearGradient id="gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FEF08A"/>
      <stop offset="50%" stop-color="#F59E0B"/>
      <stop offset="100%" stop-color="#B45309"/>
    </linearGradient>
  </defs>
  <rect width="320" height="200" fill="url(#cg)"/>
  <circle cx="160" cy="100" r="64" fill="url(#gold)" stroke="#FEF08A" stroke-width="4"/>
  <circle cx="160" cy="100" r="52" fill="#E4002B" stroke="#FDE68A" stroke-width="2.5"/>
  <polygon points="160,64 170,86 194,88 175,103 181,126 160,114 139,126 145,103 126,88 150,86" fill="#FDE68A"/>
</svg>
`);

export const kfcPlayPlinkoEmblem = svgUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200">
  <defs>
    <linearGradient id="pg" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#18181B"/>
      <stop offset="100%" stop-color="#271216"/>
    </linearGradient>
  </defs>
  <rect width="320" height="200" fill="url(#pg)"/>
  <circle cx="160" cy="36" r="10" fill="#E4002B" stroke="#FDE68A" stroke-width="3"/>
  <g fill="#FDE68A" opacity="0.85">
    <circle cx="128" cy="68" r="4"/><circle cx="160" cy="68" r="4"/><circle cx="192" cy="68" r="4"/>
    <circle cx="112" cy="98" r="4"/><circle cx="144" cy="98" r="4"/><circle cx="176" cy="98" r="4"/><circle cx="208" cy="98" r="4"/>
    <circle cx="96" cy="128" r="4"/><circle cx="128" cy="128" r="4"/><circle cx="160" cy="128" r="4"/><circle cx="192" cy="128" r="4"/><circle cx="224" cy="128" r="4"/>
  </g>
  <rect x="64" y="152" width="38" height="26" rx="6" fill="#E4002B"/>
  <rect x="110" y="152" width="38" height="26" rx="6" fill="#B45309"/>
  <rect x="156" y="152" width="38" height="26" rx="6" fill="#27272A" stroke="#52525B"/>
  <rect x="202" y="152" width="54" height="26" rx="6" fill="#E4002B"/>
</svg>
`);

