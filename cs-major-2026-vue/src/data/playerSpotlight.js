/* 明星选手详情使用用户给出的名称、图片素材、生涯数据（荣誉 / rating）与题字。
   null 表示素材未提供该生涯数据，页面显示为「—」，不使用其他页面数据填充。 */
import nikoBackground from '../assets/players/niko-background.jpg'
import nikoMain from '../assets/players/niko-main.webp'
import donkBackground from '../assets/players/donk-background.jpg'
import donkMain from '../assets/players/donk-main.webp'
import monesyBackground from '../assets/players/monesy-background.jpg'
import monesyMain from '../assets/players/monesy-main.jpg'
import shiroBackground from '../assets/players/shiro-background.jpg'
import shiroMain from '../assets/players/shiro-main.jpg'

export const SPOTLIGHT_PLAYERS = [
  {
    id: 'niko',
    name: 'NIKO',
    background: nikoBackground,
    main: nikoMain,
    backgroundAsset: 'niko背景图.jpg',
    mainAsset: 'niko背景图.webp',
    honors: ['HLTV TOP 2 · 2023', 'HLTV TOP 2 · 2017'],
    careerRating: 1.07,
    verse: '红尘踏破剑未老'
  },
  {
    id: 'donk',
    name: 'donk',
    background: donkBackground,
    main: donkMain,
    backgroundAsset: 'donk背景图.jpg',
    mainAsset: 'donk.webp',
    // 主展示海报明确印有「TOP 1 PLAYERS OF 2024 BY HLTV.ORG」。
    honors: ['HLTV TOP 1 · 2024'],
    careerRating: 1.35,
    verse: '独步红尘笑古今'
  },
  {
    id: 'monesy',
    name: 'monesy',
    background: monesyBackground,
    main: monesyMain,
    backgroundAsset: 'monesy背景图.jpg',
    mainAsset: 'monesy.jpg',
    honors: ['HLTV TOP 2 · 2024'],
    careerRating: 1.25,
    verse: '江湖不老少年心'
  },
  {
    id: 'shiro',
    name: 'shiro',
    background: shiroBackground,
    main: shiroMain,
    backgroundAsset: 'sh1ro背景图.jfif',
    mainAsset: 'sh1ro.jfif',
    honors: ['HLTV TOP 3 · 2022'],
    careerRating: 1.15,
    verse: '心气拏云欲问巅'
  }
]
