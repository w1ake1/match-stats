/* ============================================================
   队徽 / 赛事视觉资源
   ------------------------------------------------------------
   现有 furia / spirit / aurora 三枚队徽来自原素材目录，已统一
   规范化为 256×256 透明底「描边 + 字标」徽章：
     · 白底归一，消除 webp 压缩噪点
     · 光学尺寸统一（长边 ~184px 居中，四边留白 ≥36px）
     · furia 只取豹头（丢弃字标，队名本就以文字展示在徽章旁）
   新加坡站新增的 NAVI / G2 / 1win / NiP / FUT 为**占位徽章**：
     · 按同一视觉规范（斜切外框 + 中性字标）用脚本生成，
       不复制任何真实商标，仅在缺素材时保证版式完整
     · 后续拿到官方矢量图后，直接替换同名文件即可，无需改代码
   ============================================================ */

import furia from '../assets/teams/furia.png'
import spirit from '../assets/teams/spirit.png'
import aurora from '../assets/teams/aurora.png'
import natusVincere from '../assets/teams/natus-vincere.png'
import g2 from '../assets/teams/g2.png'
import oneWin from '../assets/teams/1win.png'
import nip from '../assets/teams/nip.png'
import fut from '../assets/teams/fut.png'
import gfPoster from '../assets/teams/gf-poster.webp'

/** 队徽（按 TEAMS[].id 索引） */
export const TEAM_LOGO = {
  furia,
  'natus-vincere': natusVincere,
  g2,
  '1win': oneWin,
  spirit,
  nip,
  fut,
  aurora
}

/** 总决赛海报：FURIA vs NAVI · PGL Major Singapore 2026 */
export const GF_POSTER = gfPoster

/** 取队徽，未知战队返回空串（模板里用 v-if 兜底） */
export const logoOf = id => TEAM_LOGO[id] || ''
