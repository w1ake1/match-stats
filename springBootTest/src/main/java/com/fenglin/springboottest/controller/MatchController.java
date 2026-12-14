package com.fenglin.springboottest.controller;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.fenglin.springboottest.common.Result;
import com.fenglin.springboottest.entity.MatchDuel;
import com.fenglin.springboottest.entity.MatchInfo;
import com.fenglin.springboottest.entity.MatchMap;
import com.fenglin.springboottest.entity.MatchVeto;
import com.fenglin.springboottest.service.MatchDuelService;
import com.fenglin.springboottest.service.MatchInfoService;
import com.fenglin.springboottest.service.MatchMapService;
import com.fenglin.springboottest.service.MatchVetoService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 淘汰赛对阵：返回结构与前端 MATCHES / QUARTERS 保持一致
 * maps 为元组 [地图, 胜方id, 胜方分, 负方分, [上半场A, 上半场B]?]
 * veto 为元组 [战队id|null, ban|pick|decider, 地图]
 */
@RestController
@RequestMapping("/api/matches")
public class MatchController {

    private final MatchInfoService matchInfoService;
    private final MatchMapService matchMapService;
    private final MatchVetoService matchVetoService;
    private final MatchDuelService matchDuelService;

    public MatchController(MatchInfoService matchInfoService, MatchMapService matchMapService,
                           MatchVetoService matchVetoService, MatchDuelService matchDuelService) {
        this.matchInfoService = matchInfoService;
        this.matchMapService = matchMapService;
        this.matchVetoService = matchVetoService;
        this.matchDuelService = matchDuelService;
    }

    @GetMapping
    public Result<Map<String, Object>> list() {
        List<MatchInfo> all = matchInfoService.list(new QueryWrapper<MatchInfo>().orderByAsc("sort"));

        List<Object> playoffs = new ArrayList<>();
        List<Object> quarters = new ArrayList<>();
        for (MatchInfo m : all) {
            Map<String, Object> vo = toVo(m);
            if ("quarter".equals(m.getStage())) {
                quarters.add(vo);
            } else {
                playoffs.add(vo);
            }
        }
        Map<String, Object> data = new HashMap<>();
        data.put("playoffs", playoffs);
        data.put("quarters", quarters);
        return Result.ok(data);
    }

    private Map<String, Object> toVo(MatchInfo m) {
        Map<String, Object> vo = new HashMap<>();
        vo.put("id", m.getId());
        vo.put("round", m.getRound());
        vo.put("date", m.getDate());
        vo.put("bo", m.getBo());
        vo.put("a", m.getTeamA());
        vo.put("b", m.getTeamB());
        vo.put("score", List.of(m.getScoreA(), m.getScoreB()));
        vo.put("tag", m.getTag());
        vo.put("head", m.getHead());
        vo.put("facts", m.getFacts());

        List<List<Object>> maps = new ArrayList<>();
        for (MatchMap mm : matchMapService.list(
                new QueryWrapper<MatchMap>().eq("match_id", m.getId()).orderByAsc("seq"))) {
            List<Object> row = new ArrayList<>();
            row.add(mm.getMapName());
            row.add(mm.getWinnerId());
            row.add(mm.getWinScore());
            row.add(mm.getLoseScore());
            if (mm.getHalfA() != null && mm.getHalfB() != null) {
                row.add(List.of(mm.getHalfA(), mm.getHalfB()));
            }
            maps.add(row);
        }
        vo.put("maps", maps);

        List<List<Object>> veto = new ArrayList<>();
        for (MatchVeto v : matchVetoService.list(
                new QueryWrapper<MatchVeto>().eq("match_id", m.getId()).orderByAsc("seq"))) {
            List<Object> row = new ArrayList<>();
            row.add(v.getTeamId());
            row.add(v.getAction());
            row.add(v.getMapName());
            veto.add(row);
        }
        if (!veto.isEmpty()) {
            vo.put("veto", veto);
        }

        List<Map<String, Object>> duels = new ArrayList<>();
        for (MatchDuel d : matchDuelService.list(
                new QueryWrapper<MatchDuel>().eq("match_id", m.getId()).orderByAsc("seq"))) {
            Map<String, Object> dv = new HashMap<>();
            dv.put("tag", d.getTag());
            dv.put("map", d.getMapName());
            dv.put("a", d.getNickA());
            dv.put("b", d.getNickB());
            duels.add(dv);
        }
        if (!duels.isEmpty()) {
            vo.put("duels", duels);
        }
        return vo;
    }
}
