package com.fenglin.springboottest.controller;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.fenglin.springboottest.common.Result;
import com.fenglin.springboottest.entity.Team;
import com.fenglin.springboottest.service.TeamService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** 战队：四强在前，八强其余队伍在后 */
@RestController
@RequestMapping("/api/teams")
public class TeamController {

    private final TeamService teamService;

    public TeamController(TeamService teamService) {
        this.teamService = teamService;
    }

    @GetMapping
    public Result<List<Team>> list() {
        // 固定名次顺序：冠军 FURIA → 亚军 NAVI → 季军 G2 → 殿军 1WIN → 八强其余
        List<Team> teams = teamService.list(new QueryWrapper<Team>()
                .last("ORDER BY top4 DESC, CASE id WHEN 'furia' THEN 1 WHEN 'natus-vincere' THEN 2 "
                        + "WHEN 'g2' THEN 3 WHEN '1win' THEN 4 ELSE 5 END, id"));
        return Result.ok(teams);
    }
}
