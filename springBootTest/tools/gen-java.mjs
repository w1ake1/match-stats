import { writeFileSync } from 'node:fs'

const BASE = 'D:/workSpace/springBootTest/src/main/java/com/fenglin/springboottest'
const PKG = 'com.fenglin.springboottest'

const ENTITIES = [
  ['EventInfo', 'event_info', 'Integer', [
    ['name', 'String'], ['en', 'String'], ['tier', 'String'], ['location', 'String'],
    ['dateRange', 'String'], ['prize', 'String'], ['format', 'String'], ['champion', 'String'], ['peak', 'String']]],
  ['StatItem', 'stat_item', 'Integer', [
    ['value', 'String'], ['label', 'String'], ['sort', 'Integer']]],
  ['Team', 'team', 'String', [
    ['name', 'String'], ['cn', 'String'], ['region', 'String'], ['place', 'String'], ['color', 'String'],
    ['tag', 'String'], ['seed', 'String'], ['path', 'String'], ['top4', 'Integer']]],
  ['Player', 'player', 'Integer', [
    ['nick', 'String'], ['role', 'String'], ['country', 'String'], ['badge', 'String'], ['teamId', 'String'],
    ['rating', 'Double'], ['adr', 'Double'], ['kast', 'Double'], ['kd', 'Double'], ['kpr', 'Double'], ['dpr', 'Double'],
    ['kills', 'Integer'], ['deaths', 'Integer'], ['rounds', 'Integer'], ['maps', 'Integer'],
    ['mouse', 'String'], ['keyboard', 'String'], ['headset', 'String'], ['monitor', 'String'], ['pad', 'String'],
    ['dpi', 'Integer'], ['sens', 'Double'], ['edpi', 'Integer'],
    ['radarImpact', 'Integer'], ['radarDamage', 'Integer'], ['radarEntry', 'Integer'],
    ['radarSniper', 'Integer'], ['radarUtility', 'Integer'], ['radarClutch', 'Integer']]],
  ['MatchInfo', 'match_info', 'String', [
    ['round', 'String'], ['date', 'String'], ['bo', 'String'], ['teamA', 'String'], ['teamB', 'String'],
    ['scoreA', 'Integer'], ['scoreB', 'Integer'], ['tag', 'String'], ['head', 'String'], ['facts', 'String'],
    ['stage', 'String'], ['sort', 'Integer'], ['roundsTotal', 'Integer']]],
  ['MatchMap', 'match_map', 'Integer', [
    ['matchId', 'String'], ['seq', 'Integer'], ['mapName', 'String'], ['winnerId', 'String'],
    ['winScore', 'Integer'], ['loseScore', 'Integer'], ['halfA', 'Integer'], ['halfB', 'Integer'], ['rounds', 'Integer']]],
  ['MatchVeto', 'match_veto', 'Integer', [
    ['matchId', 'String'], ['seq', 'Integer'], ['teamId', 'String'], ['action', 'String'], ['mapName', 'String']]],
  ['MatchDuel', 'match_duel', 'Integer', [
    ['matchId', 'String'], ['seq', 'Integer'], ['tag', 'String'], ['mapName', 'String'], ['nickA', 'String'], ['nickB', 'String']]],
  ['MapStat', 'map_stat', 'Integer', [
    ['matchId', 'String'], ['mapName', 'String'], ['teamId', 'String'], ['nick', 'String'],
    ['kills', 'Integer'], ['deaths', 'Integer'], ['adr', 'Double'], ['kast', 'Double'], ['rating', 'Double']]],
  ['SeriesStat', 'series_stat', 'Integer', [
    ['matchId', 'String'], ['teamId', 'String'], ['nick', 'String'],
    ['kills', 'Integer'], ['deaths', 'Integer'], ['adr', 'Double'], ['kast', 'Double'], ['rating', 'Double']]],
  ['User', 'user', 'Integer', [
    ['nick', 'String'], ['email', 'String'], ['password', 'String'], ['teamId', 'String'],
    ['topics', 'String'], ['createTime', 'java.time.LocalDateTime']]],
]

const cap = s => s.charAt(0).toUpperCase() + s.slice(1)

for (const [cls, table, pkType, fields] of ENTITIES) {
  const idType = pkType === 'String' ? 'IdType.INPUT' : 'IdType.AUTO'
  const decls = [`    @TableId(value = "id", type = ${idType})\n    private ${pkType} id;`]
  for (const [f, t] of fields) {
    const jt = t.includes('.') ? t.split('.').pop() : t
    decls.push(`    private ${jt} ${f};`)
  }
  const accessors = [['id', pkType], ...fields].map(([f, t]) => {
    const jt = t.includes('.') ? t.split('.').pop() : t
    return `    public ${jt} get${cap(f)}() { return ${f}; }\n\n    public void set${cap(f)}(${jt} ${f}) { this.${f} = ${f}; }`
  }).join('\n\n')
  const imports = ['com.baomidou.mybatisplus.annotation.IdType', 'com.baomidou.mybatisplus.annotation.TableId', 'com.baomidou.mybatisplus.annotation.TableName']
  if (fields.some(([, t]) => t.includes('LocalDateTime'))) imports.push('java.time.LocalDateTime')
  writeFileSync(`${BASE}/entity/${cls}.java`,
    `package ${PKG}.entity;

${imports.map(i => `import ${i};`).join('\n')}

@TableName("${table}")
public class ${cls} {

${decls.join('\n\n')}

${accessors}
}
`)

  writeFileSync(`${BASE}/mapper/${cls}Mapper.java`,
    `package ${PKG}.mapper;

import ${PKG}.entity.${cls};
import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface ${cls}Mapper extends BaseMapper<${cls}> {
}
`)

  writeFileSync(`${BASE}/service/${cls}Service.java`,
    `package ${PKG}.service;

import ${PKG}.entity.${cls};
import com.baomidou.mybatisplus.extension.service.IService;

public interface ${cls}Service extends IService<${cls}> {
}
`)

  writeFileSync(`${BASE}/service/impl/${cls}ServiceImpl.java`,
    `package ${PKG}.service.impl;

import ${PKG}.entity.${cls};
import ${PKG}.mapper.${cls}Mapper;
import ${PKG}.service.${cls}Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.springframework.stereotype.Service;

@Service
public class ${cls}ServiceImpl extends ServiceImpl<${cls}Mapper, ${cls}> implements ${cls}Service {
}
`)
}
console.log('generated', ENTITIES.length, 'entities x4 files')
