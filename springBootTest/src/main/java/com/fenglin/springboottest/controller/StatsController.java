package com.fenglin.springboottest.controller;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.fenglin.springboottest.common.Result;
import com.fenglin.springboottest.entity.MapStat;
import com.fenglin.springboottest.entity.MatchInfo;
import com.fenglin.springboottest.entity.MatchMap;
import com.fenglin.springboottest.entity.SeriesStat;
import com.fenglin.springboottest.service.MapStatService;
import com.fenglin.springboottest.service.MatchInfoService;
import com.fenglin.springboottest.service.MatchMapService;
import com.fenglin.springboottest.service.SeriesStatService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * 战绩统计：返回结构与前端 MAP_STATS / SERIES_STATS / SERIES_ROUNDS 保持一致
 * MAP_STATS:    { 比赛id: { 地图名: { rounds, 战队id: [[昵称,杀,死,ADR,KAST,Rating]...] } } }
 * SERIES_STATS: { 比赛id: { 战队id: [[昵称,杀,死,ADR,KAST,Rating]...] } }
 */
@RestController
@RequestMapping("/api/stats")
public class StatsController {

    private final MapStatService mapStatService;
    private final SeriesStatService seriesStatService;
    private final MatchMapService matchMapService;
    private final MatchInfoService matchInfoService;

    public StatsController(MapStatService mapStatService, SeriesStatService seriesStatService,
                           MatchMapService matchMapService, MatchInfoService matchInfoService) {
        this.mapStatService = mapStatService;
        this.seriesStatService = seriesStatService;
        this.matchMapService = matchMapService;
        this.matchInfoService = matchInfoService;
    }

    @GetMapping("/map")
    public Result<Map<String, Object>> mapStats() {
        // 每场比赛每张图的回合数
        Map<String, Map<String, Integer>> roundsMap = new HashMap<>();
        for (MatchMap mm : matchMapService.list()) {
            roundsMap.computeIfAbsent(mm.getMatchId(), k -> new HashMap<>())
                    .put(mm.getMapName(), mm.getRounds());
        }

        List<MapStat> rows = mapStatService.list(
                new QueryWrapper<MapStat>().orderByAsc("match_id").orderByAsc("id"));
        Map<String, Object> data = new LinkedHashMap<>();
        for (MapStat r : rows) {
            Map<String, Object> matchNode = (Map<String, Object>) data.computeIfAbsent(
                    r.getMatchId(), k -> new LinkedHashMap<>());
            Map<String, Object> mapNode = (Map<String, Object>) matchNode.computeIfAbsent(
                    r.getMapName(), k -> new LinkedHashMap<>());
            mapNode.putIfAbsent("rounds",
                    roundsMap.getOrDefault(r.getMatchId(), Map.of()).getOrDefault(r.getMapName(), 0));
            List<List<Object>> teamRows = (List<List<Object>>) mapNode.computeIfAbsent(
                    r.getTeamId(), k -> new ArrayList<>());
            teamRows.add(List.of(r.getNick(), r.getKills(), r.getDeaths(), r.getAdr(), r.getKast(), r.getRating()));
        }
        return Result.ok(data);
    }

    @GetMapping("/series")
    public Result<Map<String, Object>> seriesStats() {
        List<SeriesStat> rows = seriesStatService.list(
                new QueryWrapper<SeriesStat>().orderByAsc("match_id").orderByAsc("id"));
        Map<String, Object> stats = new LinkedHashMap<>();
        for (SeriesStat r : rows) {
            Map<String, Object> matchNode = (Map<String, Object>) stats.computeIfAbsent(
                    r.getMatchId(), k -> new LinkedHashMap<>());
            List<List<Object>> teamRows = (List<List<Object>>) matchNode.computeIfAbsent(
                    r.getTeamId(), k -> new ArrayList<>());
            teamRows.add(List.of(r.getNick(), r.getKills(), r.getDeaths(), r.getAdr(), r.getKast(), r.getRating()));
        }

        Map<String, Integer> rounds = new LinkedHashMap<>();
        for (MatchInfo m : matchInfoService.list(
                new QueryWrapper<MatchInfo>().gt("rounds_total", 0).orderByAsc("sort"))) {
            rounds.put(m.getId(), m.getRoundsTotal());
        }

        Map<String, Object> data = new HashMap<>();
        data.put("stats", stats);
        data.put("rounds", rounds);
        return Result.ok(data);
    }
}
