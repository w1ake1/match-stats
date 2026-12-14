-- ============================================================
-- wakes_major 数据库初始化脚本（PGL 新加坡 Major 2026 赛事查询系统）
-- 生成时间: 2026-10-16T07:56:58.797Z
-- 使用方式: mysql -uroot -p123456 < wakes_major.sql
-- ============================================================
CREATE DATABASE IF NOT EXISTS wakes_major DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE wakes_major;

DROP TABLE IF EXISTS event_info;
CREATE TABLE event_info (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL COMMENT '赛事中文名',
  en VARCHAR(200) COMMENT '赛事英文名',
  tier VARCHAR(20) COMMENT '级别',
  location VARCHAR(200) COMMENT '举办地',
  date_range VARCHAR(50) COMMENT '举办时间',
  prize VARCHAR(100) COMMENT '奖金',
  format VARCHAR(200) COMMENT '赛制',
  champion VARCHAR(200) COMMENT '冠军',
  peak VARCHAR(100) COMMENT '峰值观赛'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

DROP TABLE IF EXISTS stat_item;
CREATE TABLE stat_item (
  id INT PRIMARY KEY AUTO_INCREMENT,
  value VARCHAR(50) NOT NULL COMMENT '数值',
  label VARCHAR(200) NOT NULL COMMENT '说明',
  sort INT NOT NULL UNIQUE COMMENT '展示顺序'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

DROP TABLE IF EXISTS team;
CREATE TABLE team (
  id VARCHAR(20) PRIMARY KEY COMMENT '战队标识',
  name VARCHAR(50) NOT NULL COMMENT '英文名',
  cn VARCHAR(50) COMMENT '中文名',
  region VARCHAR(100) COMMENT '赛区',
  place VARCHAR(20) COMMENT '名次',
  color VARCHAR(10) COMMENT '主题色',
  tag VARCHAR(200) COMMENT '标签',
  seed VARCHAR(50) COMMENT '阶段战绩',
  path VARCHAR(300) COMMENT '晋级之路',
  top4 TINYINT NOT NULL DEFAULT 0 COMMENT '是否四强'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

DROP TABLE IF EXISTS player;
CREATE TABLE player (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nick VARCHAR(50) NOT NULL UNIQUE COMMENT '昵称',
  role VARCHAR(50) COMMENT '位置',
  country VARCHAR(10) COMMENT '国籍',
  badge VARCHAR(100) COMMENT '荣誉',
  team_id VARCHAR(20) NOT NULL COMMENT '所属战队',
  rating DECIMAL(4,2) DEFAULT 0 COMMENT 'Rating 3.0',
  adr DECIMAL(5,1) DEFAULT 0 COMMENT '场均伤害',
  kast DECIMAL(5,1) DEFAULT 0 COMMENT 'KAST',
  kd DECIMAL(4,2) DEFAULT 0 COMMENT 'K/D',
  kpr DECIMAL(5,3) DEFAULT 0 COMMENT '每回合击杀',
  dpr DECIMAL(5,3) DEFAULT 0 COMMENT '每回合死亡',
  kills INT DEFAULT 0, deaths INT DEFAULT 0, rounds INT DEFAULT 0, maps INT DEFAULT 0,
  mouse VARCHAR(100), keyboard VARCHAR(100), headset VARCHAR(100), monitor VARCHAR(100), pad VARCHAR(100),
  dpi INT, sens DECIMAL(4,2), edpi INT,
  radar_impact INT DEFAULT 0, radar_damage INT DEFAULT 0, radar_entry INT DEFAULT 0,
  radar_sniper INT DEFAULT 0, radar_utility INT DEFAULT 0, radar_clutch INT DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

DROP TABLE IF EXISTS match_info;
CREATE TABLE match_info (
  id VARCHAR(10) PRIMARY KEY COMMENT '比赛标识',
  round VARCHAR(50) COMMENT '轮次',
  date VARCHAR(20) COMMENT '日期',
  bo VARCHAR(10) COMMENT '赛制',
  team_a VARCHAR(20) COMMENT '战队A',
  team_b VARCHAR(20) COMMENT '战队B',
  score_a INT DEFAULT 0, score_b INT DEFAULT 0,
  tag VARCHAR(50) COMMENT '标签',
  head VARCHAR(300) COMMENT '头条',
  facts VARCHAR(500) COMMENT '战报',
  stage VARCHAR(20) COMMENT 'playoff/quarter',
  sort INT DEFAULT 0,
  rounds_total INT DEFAULT 0 COMMENT '系列赛总回合'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

DROP TABLE IF EXISTS match_map;
CREATE TABLE match_map (
  id INT PRIMARY KEY AUTO_INCREMENT,
  match_id VARCHAR(10) NOT NULL, seq INT NOT NULL,
  map_name VARCHAR(30) NOT NULL, winner_id VARCHAR(20),
  win_score INT, lose_score INT, half_a INT, half_b INT, rounds INT DEFAULT 0,
  UNIQUE KEY uq_match_map (match_id, seq)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

DROP TABLE IF EXISTS match_veto;
CREATE TABLE match_veto (
  id INT PRIMARY KEY AUTO_INCREMENT,
  match_id VARCHAR(10) NOT NULL, seq INT NOT NULL,
  team_id VARCHAR(20), action VARCHAR(10) NOT NULL, map_name VARCHAR(30) NOT NULL,
  UNIQUE KEY uq_match_veto (match_id, seq)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

DROP TABLE IF EXISTS match_duel;
CREATE TABLE match_duel (
  id INT PRIMARY KEY AUTO_INCREMENT,
  match_id VARCHAR(10) NOT NULL, seq INT NOT NULL,
  tag VARCHAR(50), map_name VARCHAR(30), nick_a VARCHAR(50), nick_b VARCHAR(50),
  UNIQUE KEY uq_match_duel (match_id, seq)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

DROP TABLE IF EXISTS map_stat;
CREATE TABLE map_stat (
  id INT PRIMARY KEY AUTO_INCREMENT,
  match_id VARCHAR(10) NOT NULL, map_name VARCHAR(30) NOT NULL,
  team_id VARCHAR(20) NOT NULL, nick VARCHAR(50) NOT NULL,
  kills INT, deaths INT, adr DECIMAL(5,1), kast DECIMAL(5,1), rating DECIMAL(4,2),
  UNIQUE KEY uq_map_stat (match_id, map_name, nick)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

DROP TABLE IF EXISTS series_stat;
CREATE TABLE series_stat (
  id INT PRIMARY KEY AUTO_INCREMENT,
  match_id VARCHAR(10) NOT NULL, team_id VARCHAR(20) NOT NULL, nick VARCHAR(50) NOT NULL,
  kills INT, deaths INT, adr DECIMAL(5,1), kast DECIMAL(5,1), rating DECIMAL(4,2),
  UNIQUE KEY uq_series_stat (match_id, nick)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

DROP TABLE IF EXISTS user;
CREATE TABLE user (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nick VARCHAR(50) NOT NULL UNIQUE COMMENT '昵称',
  email VARCHAR(100) NOT NULL COMMENT '邮箱',
  password VARCHAR(100) NOT NULL COMMENT '密码（演示明文）',
  team_id VARCHAR(20) COMMENT '主队',
  topics VARCHAR(200) COMMENT '订阅内容',
  create_time DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- PGL 新加坡 Major 2026 种子数据
-- 来源：前端 src/data/event.js / stats.js（逐图记分板 dfrag.gg + HLTV 交叉核对）
-- 说明：本脚本先 DROP 再建表，只用于人工整库重建；
--      应用启动走 db/schema.sql + db/data.sql 的幂等流程（CREATE TABLE IF NOT EXISTS + 清空后重建）。
-- ============================================================

-- ---------- 1. 赛事总览 ----------
INSERT INTO event_info (id, name, en, tier, location, date_range, prize, format, champion, peak) VALUES (1, 'PGL 新加坡 Major 2026', 'PGL MAJOR SINGAPORE 2026 · COUNTER-STRIKE 2', 'S 级', '新加坡 · 新加坡室内体育馆', '2026.11.24 – 12.13', '$1,250,000（冠军 $500,000 / 亚军 $170,000）', '32 队 · 两阶段瑞士轮 + 8 强单败（BO3 / 决赛 BO5）', 'FURIA · 队史首座 Major', 'Major 史上首次季军赛');
INSERT INTO stat_item (id, value, label, sort) VALUES (1, '32 支', '参赛队伍 · 两阶段瑞士轮', 0);
INSERT INTO stat_item (id, value, label, sort) VALUES (2, '$1,250,000', '总奖金 · 冠军独得 $500,000', 1);
INSERT INTO stat_item (id, value, label, sort) VALUES (3, '5 张', '冠军队 FURIA 淘汰赛连胜图数（未失一图）', 2);
INSERT INTO stat_item (id, value, label, sort) VALUES (4, '13.13', '决赛日 · Major 史上首个季军赛', 3);

-- ---------- 2. 清空旧一届数据（老库升级时 INSERT IGNORE 不会覆盖同名 id，必须先清） ----------
DELETE FROM map_stat;
DELETE FROM series_stat;
DELETE FROM match_duel;
DELETE FROM match_veto;
DELETE FROM match_map;
DELETE FROM match_info;
DELETE FROM player;
DELETE FROM team;

-- ---------- 3. 战队（四强 top4=1：FURIA / NAVI / G2 / 1WIN；八强其余 top4=0） ----------
INSERT INTO team (id, name, cn, region, place, color, tag, seed, path, top4) VALUES ('furia', 'FURIA', '黑豹', '美洲赛区（巴西）', '冠军', '#22d3a5', '队史首座 Major · 二度打进决赛终登顶', 'Stage 3 · 2-0', '八强 2-1 Spirit → 半决赛 2-0 1win → 决赛 3-1 NAVI', 1);
INSERT INTO team (id, name, cn, region, place, color, tag, seed, path, top4) VALUES ('natus-vincere', 'NAVI', '天生赢家', '欧洲赛区（独联体）', '亚军', '#f5c518', 'Major 三冠王冲击失利 · 队史第五个亚军', 'Stage 3 · 2-2', '八强 2-0 FUT → 半决赛 2-0 G2 → 决赛 1-3 FURIA', 1);
INSERT INTO team (id, name, cn, region, place, color, tag, seed, path, top4) VALUES ('g2', 'G2', 'G2 Esports', '欧洲赛区', '季军', '#e0455e', 'Major 史上首支季军 · 2024 上海后重返四强', 'Stage 3 · 3-0', '八强 2-0 NiP → 半决赛 0-2 NAVI → 季军赛 2-1 1win', 1);
INSERT INTO team (id, name, cn, region, place, color, tag, seed, path, top4) VALUES ('1win', '1WIN', 'The One', '独联体赛区', '殿军', '#4ea8de', '赛事黑马 · 八强爆冷横扫 Vitality', 'Stage 3 · 2-0', '八强 2-0 Vitality → 半决赛 0-2 FURIA → 季军赛 1-2 G2', 1);
INSERT INTO team (id, name, cn, region, place, color, tag, seed, path, top4) VALUES ('spirit', 'SPIRIT', '绿龙', '独联体赛区', '八强', '#8b5cf6', NULL, NULL, NULL, 0);
INSERT INTO team (id, name, cn, region, place, color, tag, seed, path, top4) VALUES ('vitality', 'VITALITY', '活力', '欧洲赛区', '八强', '#f5c518', NULL, NULL, NULL, 0);
INSERT INTO team (id, name, cn, region, place, color, tag, seed, path, top4) VALUES ('nip', 'NIP', '忍者', '欧洲赛区', '八强', '#9ae6b4', NULL, NULL, NULL, 0);
INSERT INTO team (id, name, cn, region, place, color, tag, seed, path, top4) VALUES ('fut', 'FUT', 'FUT Esports', '欧洲赛区', '八强', '#c084fc', NULL, NULL, NULL, 0);

-- ---------- 4. 选手（Rating / ADR / KAST / K-D 与六维雷达全部由淘汰赛逐图数据推导） ----------
INSERT INTO player (id, nick, role, country, badge, team_id, rating, adr, kast, kd, kpr, dpr, kills, deaths, rounds, maps, mouse, keyboard, headset, monitor, pad, dpi, sens, edpi, radar_impact, radar_damage, radar_entry, radar_sniper, radar_utility, radar_clutch) VALUES (1, 'FalleN', 'AWP / IGL', 'BR', 'Major 三冠王', 'furia', 1.15, 76.4, 78.8, 1.04, 0.681, 0.655, 77, 74, 113, 6, 'Razer Viper V3 Pro', 'Wooting 60HE', 'SteelSeries Arctis Nova Pro', 'MSI MPG 271QRX · 360Hz OLED', 'ZOWIE G-SR-SE', 400, 2.19, 876, 53, 52, 42, 60, 78, 58);
INSERT INTO player (id, nick, role, country, badge, team_id, rating, adr, kast, kd, kpr, dpr, kills, deaths, rounds, maps, mouse, keyboard, headset, monitor, pad, dpi, sens, edpi, radar_impact, radar_damage, radar_entry, radar_sniper, radar_utility, radar_clutch) VALUES (2, 'KSCERATO', '自由人', 'BR', '队史首座 Major', 'furia', 1.35, 80.5, 82.3, 1.58, 0.770, 0.487, 87, 55, 113, 6, 'VAXEE XE Wireless', 'Wooting 60HE', 'Logitech G Pro X 2', 'MSI MPG 271QRX · 360Hz OLED', 'Logitech G640', 800, 2.42, 1936, 76, 59, 81, 57, 66, 84);
INSERT INTO player (id, nick, role, country, badge, team_id, rating, adr, kast, kd, kpr, dpr, kills, deaths, rounds, maps, mouse, keyboard, headset, monitor, pad, dpi, sens, edpi, radar_impact, radar_damage, radar_entry, radar_sniper, radar_utility, radar_clutch) VALUES (3, 'yuurih', '突破手', 'BR', '队史首座 Major', 'furia', 1.19, 69.4, 82.3, 1.25, 0.619, 0.496, 70, 56, 113, 6, 'VAXEE XE Wireless', 'Logitech G Pro X TKL', 'HyperX Cloud III', 'ASUS ROG Swift PG259QN · 360Hz', 'VAXEE PA', 800, 1.53, 1224, 58, 41, 48, 42, 60, 53);
INSERT INTO player (id, nick, role, country, badge, team_id, rating, adr, kast, kd, kpr, dpr, kills, deaths, rounds, maps, mouse, keyboard, headset, monitor, pad, dpi, sens, edpi, radar_impact, radar_damage, radar_entry, radar_sniper, radar_utility, radar_clutch) VALUES (4, 'molodoy', 'AWP 狙击手', 'KZ', '赛事 MVP', 'furia', 1.54, 91.1, 78.8, 1.98, 0.982, 0.496, 111, 56, 113, 6, 'Finalmouse ULX', 'Logitech G Pro X TKL', 'Logitech G Pro X 2', 'ZOWIE XL2586X+ · 540Hz', 'Razer Gigantus V2', 800, 1.69, 1352, 99, 77, 99, 91, 55, 89);
INSERT INTO player (id, nick, role, country, badge, team_id, rating, adr, kast, kd, kpr, dpr, kills, deaths, rounds, maps, mouse, keyboard, headset, monitor, pad, dpi, sens, edpi, radar_impact, radar_damage, radar_entry, radar_sniper, radar_utility, radar_clutch) VALUES (5, 'YEKINDAR', '突破手', 'LV', NULL, 'furia', 0.92, 75.4, 67.2, 0.76, 0.558, 0.735, 63, 83, 113, 6, 'VAXEE XE Wireless', 'Wooting 60HE', 'SteelSeries Arctis Nova Pro', 'ASUS ROG Swift PG259QN · 360Hz', 'Artisan Zero XL', 800, 2.14, 1712, 26, 51, 15, 34, 43, 32);
INSERT INTO player (id, nick, role, country, badge, team_id, rating, adr, kast, kd, kpr, dpr, kills, deaths, rounds, maps, mouse, keyboard, headset, monitor, pad, dpi, sens, edpi, radar_impact, radar_damage, radar_entry, radar_sniper, radar_utility, radar_clutch) VALUES (6, 'Aleksib', 'IGL 指挥', 'FI', NULL, 'natus-vincere', 0.91, 59.3, 69.6, 0.86, 0.513, 0.600, 59, 69, 115, 6, 'VAXEE XE Wireless', 'Razer Huntsman V3 Pro', 'Logitech G Pro X 2', 'ZOWIE XL2566K · 360Hz', 'VAXEE PA', 400, 1.36, 544, 25, 24, 16, 35, 70, 38);
INSERT INTO player (id, nick, role, country, badge, team_id, rating, adr, kast, kd, kpr, dpr, kills, deaths, rounds, maps, mouse, keyboard, headset, monitor, pad, dpi, sens, edpi, radar_impact, radar_damage, radar_entry, radar_sniper, radar_utility, radar_clutch) VALUES (7, 'b1t', '步枪手', 'UA', '2021 斯德哥尔摩 Major 冠军', 'natus-vincere', 0.98, 60.5, 74.8, 0.90, 0.565, 0.626, 65, 72, 115, 6, 'VAXEE XE Wireless', 'Razer Huntsman V3 Pro', 'SteelSeries Arctis Nova Pro', 'ZOWIE XL2566K · 360Hz', 'VAXEE PA', 1600, 1.65, 2640, 33, 26, 23, 38, 54, 42);
INSERT INTO player (id, nick, role, country, badge, team_id, rating, adr, kast, kd, kpr, dpr, kills, deaths, rounds, maps, mouse, keyboard, headset, monitor, pad, dpi, sens, edpi, radar_impact, radar_damage, radar_entry, radar_sniper, radar_utility, radar_clutch) VALUES (8, 'iM', '突破手', 'RO', NULL, 'natus-vincere', 0.98, 69.2, 67.0, 0.91, 0.652, 0.713, 75, 82, 115, 6, 'VAXEE XE Wireless', 'Razer Huntsman V3 Pro', 'SteelSeries Arctis Nova Pro', 'ZOWIE XL2586X+ · 540Hz', 'VAXEE PA', 1600, 2.47, 3952, 33, 40, 32, 35, 42, 38);
INSERT INTO player (id, nick, role, country, badge, team_id, rating, adr, kast, kd, kpr, dpr, kills, deaths, rounds, maps, mouse, keyboard, headset, monitor, pad, dpi, sens, edpi, radar_impact, radar_damage, radar_entry, radar_sniper, radar_utility, radar_clutch) VALUES (9, 'w0nderful', 'AWP 狙击手', 'UA', '半决赛 MVP', 'natus-vincere', 1.24, 77.6, 73.9, 1.31, 0.817, 0.626, 94, 72, 115, 6, 'Razer Viper V3 Pro', 'Hyperion Alloy Origins 65', 'SteelSeries Arctis Nova Pro', 'ZOWIE XL2566K · 360Hz', 'Logitech G640', 800, 2.11, 1688, 64, 54, 71, 82, 49, 72);
INSERT INTO player (id, nick, role, country, badge, team_id, rating, adr, kast, kd, kpr, dpr, kills, deaths, rounds, maps, mouse, keyboard, headset, monitor, pad, dpi, sens, edpi, radar_impact, radar_damage, radar_entry, radar_sniper, radar_utility, radar_clutch) VALUES (10, 'makazze', '步枪手', 'XK', NULL, 'natus-vincere', 1.16, 88.9, 75.6, 1.00, 0.713, 0.713, 82, 82, 115, 6, 'ZOWIE EC2-CW', 'Logitech G Pro X TKL', 'HyperX Cloud III', 'ZOWIE XL2586X+ · 540Hz', 'VAXEE PA', 400, 2.02, 808, 54, 73, 43, 44, 55, 51);
INSERT INTO player (id, nick, role, country, badge, team_id, rating, adr, kast, kd, kpr, dpr, kills, deaths, rounds, maps, mouse, keyboard, headset, monitor, pad, dpi, sens, edpi, radar_impact, radar_damage, radar_entry, radar_sniper, radar_utility, radar_clutch) VALUES (11, 'huNter-', '自由人', 'BA', NULL, 'g2', 0.35, 42.1, 48.7, 0.34, 0.308, 0.897, 12, 35, 39, 2, 'Finalmouse ULX', 'Logitech G Pro X TKL', 'Razer BlackShark V2 Pro', 'ZOWIE XL2586X+ · 540Hz', 'Logitech G640', 400, 1.42, 568, 5, 5, 5, 39, 37, 45);
INSERT INTO player (id, nick, role, country, badge, team_id, rating, adr, kast, kd, kpr, dpr, kills, deaths, rounds, maps, mouse, keyboard, headset, monitor, pad, dpi, sens, edpi, radar_impact, radar_damage, radar_entry, radar_sniper, radar_utility, radar_clutch) VALUES (12, 'HeavyGod', '突破手', 'IL', '队内最高 Rating', 'g2', 0.90, 83.2, 66.7, 0.72, 0.590, 0.821, 23, 32, 39, 2, 'Pulsar X2V2', 'SteelSeries Apex Pro TKL', 'SteelSeries Arctis Nova Pro', 'ZOWIE XL2566K · 360Hz', 'Artisan Zero XL', 400, 1.64, 656, 24, 64, 17, 33, 42, 31);
INSERT INTO player (id, nick, role, country, badge, team_id, rating, adr, kast, kd, kpr, dpr, kills, deaths, rounds, maps, mouse, keyboard, headset, monitor, pad, dpi, sens, edpi, radar_impact, radar_damage, radar_entry, radar_sniper, radar_utility, radar_clutch) VALUES (13, 'MATYS', '步枪手', 'SK', NULL, 'g2', 0.84, 60.2, 59.0, 0.83, 0.641, 0.769, 25, 30, 39, 2, 'VAXEE XE Wireless', 'Wooting 60HE', 'Logitech G Pro X 2', 'ZOWIE XL2566K · 360Hz', 'ZOWIE G-SR-SE', 800, 1.72, 1376, 16, 25, 26, 34, 36, 36);
INSERT INTO player (id, nick, role, country, badge, team_id, rating, adr, kast, kd, kpr, dpr, kills, deaths, rounds, maps, mouse, keyboard, headset, monitor, pad, dpi, sens, edpi, radar_impact, radar_damage, radar_entry, radar_sniper, radar_utility, radar_clutch) VALUES (14, 'NertZ', '辅助', 'IL', NULL, 'g2', 0.62, 63.6, 58.9, 0.47, 0.410, 0.872, 16, 34, 39, 2, 'Razer Viper V3 Pro', 'Wooting 60HE', 'Logitech G Pro X 2', 'ASUS ROG Swift PG259QN · 360Hz', 'Artisan Zero XL', 400, 2.63, 1052, 5, 31, 5, 25, 54, 25);
INSERT INTO player (id, nick, role, country, badge, team_id, rating, adr, kast, kd, kpr, dpr, kills, deaths, rounds, maps, mouse, keyboard, headset, monitor, pad, dpi, sens, edpi, radar_impact, radar_damage, radar_entry, radar_sniper, radar_utility, radar_clutch) VALUES (15, 'r1nkle', 'AWP 狙击手', 'UA', NULL, 'g2', 0.84, 61.9, 59.0, 0.83, 0.615, 0.744, 24, 29, 39, 2, 'Pulsar X2V2', 'Hyperion Alloy Origins 65', 'Razer BlackShark V2 Pro', 'ZOWIE XL2586X+ · 540Hz', 'Artisan Zero XL', 800, 2.18, 1744, 16, 28, 24, 70, 32, 47);
INSERT INTO player (id, nick, role, country, badge, team_id, rating, adr, kast, kd, kpr, dpr, kills, deaths, rounds, maps, mouse, keyboard, headset, monitor, pad, dpi, sens, edpi, radar_impact, radar_damage, radar_entry, radar_sniper, radar_utility, radar_clutch) VALUES (16, 'nafany', 'IGL 指挥', 'RU', NULL, '1win', 0.57, 43.9, 64.9, 0.43, 0.351, 0.811, 13, 30, 37, 2, 'Finalmouse ULX', 'Razer Huntsman V3 Pro', 'Logitech G Pro X 2', 'ZOWIE XL2566K · 360Hz', 'Razer Gigantus V2', 400, 2.63, 1052, 5, 5, 5, 30, 64, 30);
INSERT INTO player (id, nick, role, country, badge, team_id, rating, adr, kast, kd, kpr, dpr, kills, deaths, rounds, maps, mouse, keyboard, headset, monitor, pad, dpi, sens, edpi, radar_impact, radar_damage, radar_entry, radar_sniper, radar_utility, radar_clutch) VALUES (17, 'Ax1Le', '步枪手', 'RU', NULL, '1win', 0.95, 85.3, 62.1, 0.80, 0.649, 0.811, 24, 30, 37, 2, 'Finalmouse ULX', 'Hyperion Alloy Origins 65', 'SteelSeries Arctis Nova Pro', 'MSI MPG 271QRX · 360Hz OLED', 'Artisan Zero XL', 400, 2.53, 1012, 29, 67, 26, 37, 39, 39);
INSERT INTO player (id, nick, role, country, badge, team_id, rating, adr, kast, kd, kpr, dpr, kills, deaths, rounds, maps, mouse, keyboard, headset, monitor, pad, dpi, sens, edpi, radar_impact, radar_damage, radar_entry, radar_sniper, radar_utility, radar_clutch) VALUES (18, 'fame', '突破手', 'RU', NULL, '1win', 0.78, 53.7, 62.2, 0.74, 0.541, 0.730, 20, 27, 37, 2, 'Logitech G Pro X Superlight 2', 'Logitech G Pro X TKL', 'HyperX Cloud III', 'MSI MPG 271QRX · 360Hz OLED', 'Logitech G640', 800, 1.17, 936, 9, 15, 12, 29, 37, 27);
INSERT INTO player (id, nick, role, country, badge, team_id, rating, adr, kast, kd, kpr, dpr, kills, deaths, rounds, maps, mouse, keyboard, headset, monitor, pad, dpi, sens, edpi, radar_impact, radar_damage, radar_entry, radar_sniper, radar_utility, radar_clutch) VALUES (19, 'BELCHONOKK', '辅助', 'RU', '八强单图 1.81', '1win', 0.94, 71.1, 70.3, 0.81, 0.595, 0.730, 22, 27, 37, 2, 'ZOWIE EC2-CW', 'SteelSeries Apex Pro TKL', 'SteelSeries Arctis Nova Pro', 'MSI MPG 271QRX · 360Hz OLED', 'VAXEE PA', 800, 2.51, 2008, 28, 43, 21, 31, 67, 33);
INSERT INTO player (id, nick, role, country, badge, team_id, rating, adr, kast, kd, kpr, dpr, kills, deaths, rounds, maps, mouse, keyboard, headset, monitor, pad, dpi, sens, edpi, radar_impact, radar_damage, radar_entry, radar_sniper, radar_utility, radar_clutch) VALUES (20, 'ArtFr0st', 'AWP 狙击手', 'RU', NULL, '1win', 0.97, 65.8, 70.2, 0.92, 0.595, 0.649, 22, 24, 37, 2, 'ZOWIE EC2-CW', 'Hyperion Alloy Origins 65', 'HyperX Cloud III', 'MSI MPG 271QRX · 360Hz OLED', 'Razer Gigantus V2', 400, 1.86, 744, 32, 35, 27, 74, 45, 53);

-- ---------- 5. 淘汰赛对阵：半决赛、总决赛（含 veto 与对位） ----------
INSERT INTO match_info (id, round, date, bo, team_a, team_b, score_a, score_b, tag, head, facts, stage, sort, rounds_total) VALUES ('sf1', '半决赛 1', '2026.12.12', 'BO3', 'natus-vincere', 'g2', 2, 0, '系列赛 MVP', 'w0nderful 1.76 Rating · 44-20 · 106.6 ADR｜NAVI 零封 G2 晋级决赛', 'NAVI 两图直落：Mirage 13-9（半场 6-6，iM 单图 24 杀 1.76）、Dust2 13-4（半场 9-3，w0nderful 23 杀 2.03）；G2 自 2024 上海 Major 后重返四强，队内 huNter- 两图仅 0.35 Rating', 'playoff', 0, 39);
INSERT INTO match_map (match_id, seq, map_name, winner_id, win_score, lose_score, half_a, half_b, rounds) VALUES ('sf1', 0, 'Mirage', 'natus-vincere', 13, 9, 6, 6, 22);
INSERT INTO match_map (match_id, seq, map_name, winner_id, win_score, lose_score, half_a, half_b, rounds) VALUES ('sf1', 1, 'Dust2', 'natus-vincere', 13, 4, 9, 3, 17);
INSERT INTO match_veto (match_id, seq, team_id, action, map_name) VALUES ('sf1', 0, 'natus-vincere', 'ban', 'Inferno');
INSERT INTO match_veto (match_id, seq, team_id, action, map_name) VALUES ('sf1', 1, 'g2', 'ban', 'Cache');
INSERT INTO match_veto (match_id, seq, team_id, action, map_name) VALUES ('sf1', 2, 'natus-vincere', 'pick', 'Mirage');
INSERT INTO match_veto (match_id, seq, team_id, action, map_name) VALUES ('sf1', 3, 'g2', 'pick', 'Dust2');
INSERT INTO match_veto (match_id, seq, team_id, action, map_name) VALUES ('sf1', 4, 'g2', 'ban', 'Nuke');
INSERT INTO match_veto (match_id, seq, team_id, action, map_name) VALUES ('sf1', 5, 'natus-vincere', 'ban', 'Anubis');
INSERT INTO match_veto (match_id, seq, team_id, action, map_name) VALUES ('sf1', 6, NULL, 'decider', 'Ancient');
INSERT INTO match_duel (match_id, seq, tag, map_name, nick_a, nick_b) VALUES ('sf1', 0, '狙击对位', 'Dust2', 'w0nderful', 'r1nkle');
INSERT INTO match_duel (match_id, seq, tag, map_name, nick_a, nick_b) VALUES ('sf1', 1, '突破手对位', 'Mirage', 'iM', 'HeavyGod');
INSERT INTO match_duel (match_id, seq, tag, map_name, nick_a, nick_b) VALUES ('sf1', 2, '自由人对位', 'Dust2', 'Aleksib', 'NertZ');
INSERT INTO match_info (id, round, date, bo, team_a, team_b, score_a, score_b, tag, head, facts, stage, sort, rounds_total) VALUES ('sf2', '半决赛 2', '2026.12.12', 'BO3', 'furia', '1win', 2, 0, '系列赛 MVP', 'yuurih 1.35 Rating · 22-17 · Dust2 逆转｜FURIA 淘汰黑马 1win', 'FURIA 两图过关：Cache 13-2（半场 10-2，KSCERATO 手枪局 1v3 残局）、Dust2 13-9（1win 曾 4-0 开局、FURIA 半场 7-5，9-9 后连拿四回合）；KSCERATO 系列赛 1.71 Rating 为全场最高，1win 黑马之旅止步殿军', 'playoff', 1, 37);
INSERT INTO match_map (match_id, seq, map_name, winner_id, win_score, lose_score, half_a, half_b, rounds) VALUES ('sf2', 0, 'Cache', 'furia', 13, 2, 10, 2, 15);
INSERT INTO match_map (match_id, seq, map_name, winner_id, win_score, lose_score, half_a, half_b, rounds) VALUES ('sf2', 1, 'Dust2', 'furia', 13, 9, 7, 5, 22);
INSERT INTO match_veto (match_id, seq, team_id, action, map_name) VALUES ('sf2', 0, '1win', 'ban', 'Mirage');
INSERT INTO match_veto (match_id, seq, team_id, action, map_name) VALUES ('sf2', 1, 'furia', 'ban', 'Ancient');
INSERT INTO match_veto (match_id, seq, team_id, action, map_name) VALUES ('sf2', 2, '1win', 'pick', 'Cache');
INSERT INTO match_veto (match_id, seq, team_id, action, map_name) VALUES ('sf2', 3, 'furia', 'pick', 'Dust2');
INSERT INTO match_veto (match_id, seq, team_id, action, map_name) VALUES ('sf2', 4, 'furia', 'ban', 'Overpass');
INSERT INTO match_veto (match_id, seq, team_id, action, map_name) VALUES ('sf2', 5, '1win', 'ban', 'Nuke');
INSERT INTO match_veto (match_id, seq, team_id, action, map_name) VALUES ('sf2', 6, NULL, 'decider', 'Anubis');
INSERT INTO match_duel (match_id, seq, tag, map_name, nick_a, nick_b) VALUES ('sf2', 0, '狙击对位', 'Dust2', 'molodoy', 'ArtFr0st');
INSERT INTO match_duel (match_id, seq, tag, map_name, nick_a, nick_b) VALUES ('sf2', 1, '突破手对位', 'Dust2', 'YEKINDAR', 'fame');
INSERT INTO match_duel (match_id, seq, tag, map_name, nick_a, nick_b) VALUES ('sf2', 2, '核心对位', 'Cache', 'KSCERATO', 'nafany');
INSERT INTO match_info (id, round, date, bo, team_a, team_b, score_a, score_b, tag, head, facts, stage, sort, rounds_total) VALUES ('gf', '总决赛', '2026.12.13', 'BO5', 'furia', 'natus-vincere', 3, 1, '决赛 MVP', 'molodoy · 1.56 Rating · 77-40 · 98.1 ADR｜决赛四图全场最高', 'FURIA 3-1 NAVI，队史首座 Major：Dust2 13-5（半场 10-2，molodoy 单图 21 杀 1.94）、Ancient 13-7（半场 9-3）、Inferno 8-13（makazze 单图 23 杀 1.83，NAVI 在半场 8-4 后扳回一图）、Cache 13-4（FalleN 18-8、1.68 收尾）；molodoy 当选赛事 MVP，FalleN 时隔 3808 天再夺 Major 成三冠王', 'playoff', 2, 76);
INSERT INTO match_map (match_id, seq, map_name, winner_id, win_score, lose_score, half_a, half_b, rounds) VALUES ('gf', 0, 'Dust2', 'furia', 13, 5, 10, 2, 18);
INSERT INTO match_map (match_id, seq, map_name, winner_id, win_score, lose_score, half_a, half_b, rounds) VALUES ('gf', 1, 'Ancient', 'furia', 13, 7, 9, 3, 20);
INSERT INTO match_map (match_id, seq, map_name, winner_id, win_score, lose_score, half_a, half_b, rounds) VALUES ('gf', 2, 'Inferno', 'natus-vincere', 13, 8, 8, 4, 21);
INSERT INTO match_map (match_id, seq, map_name, winner_id, win_score, lose_score, half_a, half_b, rounds) VALUES ('gf', 3, 'Cache', 'furia', 13, 4, 9, 3, 17);
INSERT INTO match_veto (match_id, seq, team_id, action, map_name) VALUES ('gf', 0, 'natus-vincere', 'ban', 'Nuke');
INSERT INTO match_veto (match_id, seq, team_id, action, map_name) VALUES ('gf', 1, 'furia', 'ban', 'Anubis');
INSERT INTO match_veto (match_id, seq, team_id, action, map_name) VALUES ('gf', 2, 'furia', 'pick', 'Dust2');
INSERT INTO match_veto (match_id, seq, team_id, action, map_name) VALUES ('gf', 3, 'furia', 'pick', 'Ancient');
INSERT INTO match_veto (match_id, seq, team_id, action, map_name) VALUES ('gf', 4, 'natus-vincere', 'pick', 'Inferno');
INSERT INTO match_veto (match_id, seq, team_id, action, map_name) VALUES ('gf', 5, 'natus-vincere', 'pick', 'Cache');
INSERT INTO match_veto (match_id, seq, team_id, action, map_name) VALUES ('gf', 6, NULL, 'decider', 'Mirage');
INSERT INTO match_duel (match_id, seq, tag, map_name, nick_a, nick_b) VALUES ('gf', 0, '狙击对位', 'Dust2', 'molodoy', 'w0nderful');
INSERT INTO match_duel (match_id, seq, tag, map_name, nick_a, nick_b) VALUES ('gf', 1, '突破手对位', 'Ancient', 'YEKINDAR', 'iM');
INSERT INTO match_duel (match_id, seq, tag, map_name, nick_a, nick_b) VALUES ('gf', 2, '核心对位', 'Cache', 'FalleN', 'Aleksib');
INSERT INTO match_info (id, round, date, bo, team_a, team_b, score_a, score_b, tag, head, facts, stage, sort, rounds_total) VALUES ('qf1', '四分之一决赛 1', '2026.12.10', 'BO3', 'g2', 'nip', 2, 0, '晋级', 'G2 → 半决赛', 'G2 两图横扫 NiP：Nuke 13-10（半场 7-5）、Anubis 13-9（半场 8-4）；HeavyGod 全场 40-27、90.1 ADR、1.54 Rating（Anubis 单图 1.91），NiP 从第一阶段一路突围的黑马之旅止步八强', 'quarter', 3, 0);
INSERT INTO match_map (match_id, seq, map_name, winner_id, win_score, lose_score, half_a, half_b, rounds) VALUES ('qf1', 0, 'Nuke', 'g2', 13, 10, 7, 5, 23);
INSERT INTO match_map (match_id, seq, map_name, winner_id, win_score, lose_score, half_a, half_b, rounds) VALUES ('qf1', 1, 'Anubis', 'g2', 13, 9, 8, 4, 22);
INSERT INTO match_info (id, round, date, bo, team_a, team_b, score_a, score_b, tag, head, facts, stage, sort, rounds_total) VALUES ('qf2', '四分之一决赛 2', '2026.12.10', 'BO3', 'natus-vincere', 'fut', 2, 0, '晋级', 'NAVI → 半决赛', '「NAVI 青训内战」：Ancient 13-10 与 Dust2 13-11，两图 NAVI 均以 8-4 领先半场；b1t 系列赛 1.41（Dust2 单图 1.73），FUT 两阶段全胜的不败金身就此终结', 'quarter', 4, 0);
INSERT INTO match_map (match_id, seq, map_name, winner_id, win_score, lose_score, half_a, half_b, rounds) VALUES ('qf2', 0, 'Ancient', 'natus-vincere', 13, 10, 8, 4, 23);
INSERT INTO match_map (match_id, seq, map_name, winner_id, win_score, lose_score, half_a, half_b, rounds) VALUES ('qf2', 1, 'Dust2', 'natus-vincere', 13, 11, 8, 4, 24);
INSERT INTO match_info (id, round, date, bo, team_a, team_b, score_a, score_b, tag, head, facts, stage, sort, rounds_total) VALUES ('qf3', '四分之一决赛 3', '2026.12.11', 'BO3', '1win', 'vitality', 2, 0, '晋级', '1WIN → 半决赛', '淘汰赛最大冷门：1win 两图都是上半场 5-7 落后、下半场 CT 方翻盘——Cache 13-11（BELCHONOKK 单图 1.81）、Inferno 13-7（fame 系列赛 1.27），Vitality 继科隆后连续两届 Major 止步八强', 'quarter', 5, 0);
INSERT INTO match_map (match_id, seq, map_name, winner_id, win_score, lose_score, half_a, half_b, rounds) VALUES ('qf3', 0, 'Cache', '1win', 13, 11, 5, 7, 24);
INSERT INTO match_map (match_id, seq, map_name, winner_id, win_score, lose_score, half_a, half_b, rounds) VALUES ('qf3', 1, 'Inferno', '1win', 13, 7, 5, 7, 20);
INSERT INTO match_info (id, round, date, bo, team_a, team_b, score_a, score_b, tag, head, facts, stage, sort, rounds_total) VALUES ('qf4', '四分之一决赛 4', '2026.12.11', 'BO3', 'furia', 'spirit', 2, 1, '晋级', 'FURIA → 半决赛', '三图鏖战：Spirit 先取 Ancient 13-10（半场 7-5），FURIA 在 Dust2 打满加时 16-14 扳平（半场 9-3 后被追平），决胜图 Mirage 13-8；molodoy 系列赛 1.69 Rating 领跑', 'quarter', 6, 0);
INSERT INTO match_map (match_id, seq, map_name, winner_id, win_score, lose_score, half_a, half_b, rounds) VALUES ('qf4', 0, 'Ancient', 'spirit', 13, 10, 7, 5, 23);
INSERT INTO match_map (match_id, seq, map_name, winner_id, win_score, lose_score, half_a, half_b, rounds) VALUES ('qf4', 1, 'Dust2', 'furia', 16, 14, 9, 3, 30);
INSERT INTO match_map (match_id, seq, map_name, winner_id, win_score, lose_score, half_a, half_b, rounds) VALUES ('qf4', 2, 'Mirage', 'furia', 13, 8, 6, 6, 21);
INSERT INTO match_info (id, round, date, bo, team_a, team_b, score_a, score_b, tag, head, facts, stage, sort, rounds_total) VALUES ('qf5', '季军赛', '2026.12.13', 'BO3', '1win', 'g2', 1, 2, '季军', 'G2 → 季军', 'Major 史上首场季军赛：G2 让一追二，Mirage 9-13 先失一图（半场 6-6）、Ancient 13-6 扳平、Dust2 13-11 决胜；HeavyGod 赛后表示「拿第三名总比什么都没有强」，1win 以殿军结束黑马之旅', 'quarter', 7, 0);
INSERT INTO match_map (match_id, seq, map_name, winner_id, win_score, lose_score, half_a, half_b, rounds) VALUES ('qf5', 0, 'Mirage', '1win', 13, 9, 6, 6, 22);
INSERT INTO match_map (match_id, seq, map_name, winner_id, win_score, lose_score, half_a, half_b, rounds) VALUES ('qf5', 1, 'Ancient', 'g2', 13, 6, 7, 5, 19);
INSERT INTO match_map (match_id, seq, map_name, winner_id, win_score, lose_score, half_a, half_b, rounds) VALUES ('qf5', 2, 'Dust2', 'g2', 13, 11, 7, 5, 24);

-- ---------- 6. 逐图战绩与系列赛合计 ----------
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf1', 'Mirage', 'natus-vincere', 'iM', 24, 13, 126.5, 86.4, 1.76);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf1', 'Mirage', 'natus-vincere', 'w0nderful', 21, 11, 96.6, 81.8, 1.55);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf1', 'Mirage', 'natus-vincere', 'b1t', 15, 11, 67.5, 81.8, 1.22);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf1', 'Mirage', 'natus-vincere', 'makazze', 14, 11, 57.0, 81.8, 1.14);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf1', 'Mirage', 'natus-vincere', 'Aleksib', 8, 11, 42.0, 72.7, 0.80);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf1', 'Mirage', 'g2', 'r1nkle', 14, 14, 73.0, 68.2, 1.02);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf1', 'Mirage', 'g2', 'MATYS', 14, 15, 62.0, 68.2, 0.96);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf1', 'Mirage', 'g2', 'HeavyGod', 13, 17, 81.3, 63.6, 0.89);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf1', 'Mirage', 'g2', 'huNter-', 8, 18, 44.9, 59.1, 0.52);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf1', 'Mirage', 'g2', 'NertZ', 7, 18, 48.7, 54.5, 0.48);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf1', 'Dust2', 'natus-vincere', 'w0nderful', 23, 9, 119.6, 94.1, 2.03);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf1', 'Dust2', 'natus-vincere', 'iM', 15, 11, 70.2, 76.5, 1.28);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf1', 'Dust2', 'natus-vincere', 'b1t', 15, 8, 84.0, 82.4, 1.48);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf1', 'Dust2', 'natus-vincere', 'makazze', 14, 10, 103.3, 94.1, 1.54);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf1', 'Dust2', 'natus-vincere', 'Aleksib', 11, 7, 88.4, 94.1, 1.44);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf1', 'Dust2', 'g2', 'MATYS', 11, 15, 57.8, 47.1, 0.68);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf1', 'Dust2', 'g2', 'HeavyGod', 10, 15, 85.6, 70.6, 0.92);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf1', 'Dust2', 'g2', 'r1nkle', 10, 15, 47.6, 47.1, 0.60);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf1', 'Dust2', 'g2', 'NertZ', 9, 16, 82.9, 64.7, 0.80);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf1', 'Dust2', 'g2', 'huNter-', 4, 17, 38.5, 35.3, 0.13);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf2', 'Cache', 'furia', 'molodoy', 17, 6, 84.4, 80.0, 1.70);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf2', 'Cache', 'furia', 'FalleN', 16, 10, 140.7, 100.0, 1.86);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf2', 'Cache', 'furia', 'YEKINDAR', 15, 11, 101.9, 73.3, 1.43);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf2', 'Cache', 'furia', 'KSCERATO', 11, 4, 78.7, 93.3, 1.51);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf2', 'Cache', 'furia', 'yuurih', 8, 6, 65.3, 100.0, 1.27);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf2', 'Cache', '1win', 'ArtFr0st', 9, 11, 76.7, 53.3, 0.83);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf2', 'Cache', '1win', 'fame', 8, 14, 43.9, 53.3, 0.57);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf2', 'Cache', '1win', 'Ax1Le', 7, 14, 69.8, 60.0, 0.66);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf2', 'Cache', '1win', 'BELCHONOKK', 7, 15, 69.9, 60.0, 0.61);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf2', 'Cache', '1win', 'nafany', 5, 15, 36.1, 60.0, 0.38);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf2', 'Dust2', 'furia', 'KSCERATO', 17, 12, 77.7, 72.7, 1.24);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf2', 'Dust2', 'furia', 'yuurih', 17, 10, 81.0, 81.8, 1.35);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf2', 'Dust2', 'furia', 'molodoy', 17, 10, 71.7, 86.4, 1.36);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf2', 'Dust2', 'furia', 'FalleN', 10, 15, 49.9, 77.3, 0.83);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf2', 'Dust2', 'furia', 'YEKINDAR', 7, 19, 66.8, 50.0, 0.49);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf2', 'Dust2', '1win', 'Ax1Le', 17, 16, 95.9, 63.6, 1.14);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf2', 'Dust2', '1win', 'BELCHONOKK', 15, 12, 72.0, 77.3, 1.17);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf2', 'Dust2', '1win', 'ArtFr0st', 13, 13, 58.4, 81.8, 1.07);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf2', 'Dust2', '1win', 'fame', 12, 13, 60.4, 68.2, 0.93);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf2', 'Dust2', '1win', 'nafany', 8, 15, 49.3, 68.2, 0.70);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'Dust2', 'furia', 'molodoy', 21, 7, 123.1, 88.9, 1.94);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'Dust2', 'furia', 'KSCERATO', 15, 10, 72.6, 83.3, 1.35);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'Dust2', 'furia', 'FalleN', 13, 13, 67.7, 66.7, 1.03);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'Dust2', 'furia', 'YEKINDAR', 11, 12, 87.1, 83.3, 1.17);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'Dust2', 'furia', 'yuurih', 8, 9, 58.7, 83.3, 1.01);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'Dust2', 'natus-vincere', 'w0nderful', 19, 10, 79.1, 72.2, 1.46);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'Dust2', 'natus-vincere', 'Aleksib', 10, 13, 67.1, 66.7, 0.89);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'Dust2', 'natus-vincere', 'b1t', 9, 14, 52.9, 77.8, 0.83);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'Dust2', 'natus-vincere', 'makazze', 7, 16, 73.1, 77.8, 0.76);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'Dust2', 'natus-vincere', 'iM', 6, 15, 49.3, 50.0, 0.45);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'Ancient', 'furia', 'KSCERATO', 21, 9, 102.0, 90.0, 1.73);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'Ancient', 'furia', 'molodoy', 21, 9, 109.5, 80.0, 1.70);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'Ancient', 'furia', 'FalleN', 11, 12, 65.2, 75.0, 0.99);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'Ancient', 'furia', 'yuurih', 11, 10, 55.6, 75.0, 1.03);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'Ancient', 'furia', 'YEKINDAR', 10, 11, 74.5, 70.0, 0.98);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'Ancient', 'natus-vincere', 'makazze', 19, 16, 99.6, 55.0, 1.19);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'Ancient', 'natus-vincere', 'w0nderful', 11, 15, 63.4, 55.0, 0.76);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'Ancient', 'natus-vincere', 'Aleksib', 7, 13, 44.5, 55.0, 0.57);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'Ancient', 'natus-vincere', 'b1t', 7, 13, 51.8, 60.0, 0.63);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'Ancient', 'natus-vincere', 'iM', 6, 18, 41.5, 45.0, 0.36);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'Inferno', 'furia', 'molodoy', 19, 15, 79.9, 61.9, 1.21);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'Inferno', 'furia', 'yuurih', 13, 14, 70.3, 76.2, 1.05);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'Inferno', 'furia', 'YEKINDAR', 12, 17, 73.0, 57.1, 0.80);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'Inferno', 'furia', 'FalleN', 9, 16, 61.9, 71.4, 0.80);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'Inferno', 'furia', 'KSCERATO', 8, 12, 51.6, 71.4, 0.79);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'Inferno', 'natus-vincere', 'makazze', 23, 13, 138.0, 90.5, 1.83);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'Inferno', 'natus-vincere', 'Aleksib', 13, 12, 64.3, 76.2, 1.08);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'Inferno', 'natus-vincere', 'iM', 13, 12, 58.7, 71.4, 1.01);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'Inferno', 'natus-vincere', 'b1t', 12, 12, 61.1, 81.0, 1.07);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'Inferno', 'natus-vincere', 'w0nderful', 10, 12, 43.3, 81.0, 0.91);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'Cache', 'furia', 'FalleN', 18, 8, 94.5, 88.2, 1.68);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'Cache', 'furia', 'molodoy', 16, 9, 80.7, 76.5, 1.42);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'Cache', 'furia', 'KSCERATO', 15, 8, 104.6, 88.2, 1.60);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'Cache', 'furia', 'yuurih', 13, 7, 84.6, 82.4, 1.41);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'Cache', 'furia', 'YEKINDAR', 8, 13, 54.4, 76.5, 0.83);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'Cache', 'natus-vincere', 'iM', 11, 13, 60.5, 70.6, 0.93);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'Cache', 'natus-vincere', 'Aleksib', 10, 13, 55.7, 52.9, 0.74);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'Cache', 'natus-vincere', 'w0nderful', 10, 15, 68.4, 58.8, 0.77);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'Cache', 'natus-vincere', 'b1t', 7, 14, 45.5, 64.7, 0.62);
INSERT INTO map_stat (match_id, map_name, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'Cache', 'natus-vincere', 'makazze', 5, 16, 59.2, 52.9, 0.42);
INSERT INTO series_stat (match_id, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf1', 'natus-vincere', 'Aleksib', 19, 18, 62.2, 82.0, 1.08);
INSERT INTO series_stat (match_id, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf1', 'natus-vincere', 'b1t', 30, 19, 74.7, 82.1, 1.33);
INSERT INTO series_stat (match_id, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf1', 'natus-vincere', 'iM', 39, 24, 102.0, 82.1, 1.55);
INSERT INTO series_stat (match_id, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf1', 'natus-vincere', 'w0nderful', 44, 20, 106.6, 87.2, 1.76);
INSERT INTO series_stat (match_id, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf1', 'natus-vincere', 'makazze', 28, 21, 77.2, 87.2, 1.31);
INSERT INTO series_stat (match_id, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf1', 'g2', 'huNter-', 12, 35, 42.1, 48.7, 0.35);
INSERT INTO series_stat (match_id, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf1', 'g2', 'HeavyGod', 23, 32, 83.2, 66.7, 0.90);
INSERT INTO series_stat (match_id, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf1', 'g2', 'MATYS', 25, 30, 60.2, 59.0, 0.84);
INSERT INTO series_stat (match_id, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf1', 'g2', 'NertZ', 16, 34, 63.6, 58.9, 0.62);
INSERT INTO series_stat (match_id, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf1', 'g2', 'r1nkle', 24, 29, 61.9, 59.0, 0.84);
INSERT INTO series_stat (match_id, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf2', 'furia', 'FalleN', 26, 25, 86.7, 86.5, 1.25);
INSERT INTO series_stat (match_id, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf2', 'furia', 'KSCERATO', 28, 16, 78.1, 81.1, 1.35);
INSERT INTO series_stat (match_id, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf2', 'furia', 'yuurih', 25, 16, 74.6, 89.2, 1.32);
INSERT INTO series_stat (match_id, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf2', 'furia', 'molodoy', 34, 16, 76.8, 83.8, 1.50);
INSERT INTO series_stat (match_id, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf2', 'furia', 'YEKINDAR', 22, 30, 81.0, 59.4, 0.87);
INSERT INTO series_stat (match_id, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf2', '1win', 'nafany', 13, 30, 43.9, 64.9, 0.57);
INSERT INTO series_stat (match_id, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf2', '1win', 'Ax1Le', 24, 30, 85.3, 62.1, 0.95);
INSERT INTO series_stat (match_id, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf2', '1win', 'fame', 20, 27, 53.7, 62.2, 0.78);
INSERT INTO series_stat (match_id, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf2', '1win', 'BELCHONOKK', 22, 27, 71.1, 70.3, 0.94);
INSERT INTO series_stat (match_id, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('sf2', '1win', 'ArtFr0st', 22, 24, 65.8, 70.2, 0.97);
INSERT INTO series_stat (match_id, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'furia', 'FalleN', 51, 49, 71.4, 75.0, 1.10);
INSERT INTO series_stat (match_id, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'furia', 'KSCERATO', 59, 39, 81.7, 82.9, 1.35);
INSERT INTO series_stat (match_id, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'furia', 'yuurih', 45, 40, 66.9, 79.0, 1.12);
INSERT INTO series_stat (match_id, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'furia', 'molodoy', 77, 40, 98.1, 76.3, 1.56);
INSERT INTO series_stat (match_id, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'furia', 'YEKINDAR', 41, 53, 72.6, 71.0, 0.94);
INSERT INTO series_stat (match_id, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'natus-vincere', 'Aleksib', 40, 51, 57.8, 63.2, 0.82);
INSERT INTO series_stat (match_id, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'natus-vincere', 'b1t', 35, 53, 53.2, 71.1, 0.80);
INSERT INTO series_stat (match_id, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'natus-vincere', 'iM', 36, 58, 52.4, 59.2, 0.69);
INSERT INTO series_stat (match_id, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'natus-vincere', 'w0nderful', 50, 52, 62.7, 67.1, 0.97);
INSERT INTO series_stat (match_id, team_id, nick, kills, deaths, adr, kast, rating) VALUES ('gf', 'natus-vincere', 'makazze', 54, 61, 94.9, 69.7, 1.09);

-- ---------- 7. 赛事总览的就地纠正（这两张表不清空，靠 UPDATE 覆盖旧值） ----------
UPDATE event_info SET name = 'PGL 新加坡 Major 2026', en = 'PGL MAJOR SINGAPORE 2026 · COUNTER-STRIKE 2', tier = 'S 级', location = '新加坡 · 新加坡室内体育馆', date_range = '2026.11.24 – 12.13', prize = '$1,250,000（冠军 $500,000 / 亚军 $170,000）', format = '32 队 · 两阶段瑞士轮 + 8 强单败（BO3 / 决赛 BO5）', champion = 'FURIA · 队史首座 Major', peak = 'Major 史上首次季军赛' WHERE id = 1;
UPDATE stat_item SET value = '32 支', label = '参赛队伍 · 两阶段瑞士轮' WHERE id = 1;
UPDATE stat_item SET value = '$1,250,000', label = '总奖金 · 冠军独得 $500,000' WHERE id = 2;
UPDATE stat_item SET value = '5 张', label = '冠军队 FURIA 淘汰赛连胜图数（未失一图）' WHERE id = 3;
UPDATE stat_item SET value = '13.13', label = '决赛日 · Major 史上首个季军赛' WHERE id = 4;
DELETE FROM stat_item WHERE id > 4;
