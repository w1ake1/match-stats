package com.fenglin.springboottest.controller;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.fenglin.springboottest.common.Result;
import com.fenglin.springboottest.config.MetaConst;
import com.fenglin.springboottest.entity.Player;
import com.fenglin.springboottest.entity.Team;
import com.fenglin.springboottest.service.PlayerService;
import com.fenglin.springboottest.service.TeamService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * 选手：返回结构与前端历史本地数据完全一致
 * （含 team 嵌套对象、gear 外设对象、radar 六维数组）
 */
@RestController
@RequestMapping("/api/players")
public class PlayerController {

    private final PlayerService playerService;
    private final TeamService teamService;

    public PlayerController(PlayerService playerService, TeamService teamService) {
        this.playerService = playerService;
        this.teamService = teamService;
    }

    @GetMapping
    public Result<List<Map<String, Object>>> list(@RequestParam(required = false) String teamId) {
        QueryWrapper<Player> qw = new QueryWrapper<>();
        if (teamId != null && !teamId.isBlank() && !"all".equals(teamId)) {
            qw.eq("team_id", teamId);
        }
        qw.orderByAsc("id");
        List<Player> players = playerService.list(qw);
        Map<String, Team> teamMap = teamService.list().stream()
                .collect(Collectors.toMap(Team::getId, Function.identity()));

        List<Map<String, Object>> data = new ArrayList<>();
        for (Player p : players) {
            data.add(toVo(p, teamMap.get(p.getTeamId())));
        }
        return Result.ok(data);
    }

    @GetMapping("/{nick}")
    public Result<Map<String, Object>> one(@PathVariable String nick) {
        Player p = playerService.getOne(new QueryWrapper<Player>().eq("nick", nick), false);
        if (p == null) {
            return Result.fail("选手不存在: " + nick);
        }
        Team t = teamService.getById(p.getTeamId());
        return Result.ok(toVo(p, t));
    }

    /** 组装成前端约定结构 */
    private Map<String, Object> toVo(Player p, Team t) {
        Map<String, Object> vo = new HashMap<>();
        vo.put("nick", p.getNick());
        vo.put("role", p.getRole());
        vo.put("country", p.getCountry());
        vo.put("badge", p.getBadge());
        vo.put("color", t != null ? t.getColor() : null);

        if (t != null) {
            Map<String, Object> team = new HashMap<>();
            team.put("id", t.getId());
            team.put("name", t.getName());
            team.put("cn", t.getCn());
            team.put("region", t.getRegion());
            team.put("place", t.getPlace());
            team.put("color", t.getColor());
            team.put("tag", t.getTag());
            team.put("seed", t.getSeed());
            team.put("path", t.getPath());
            team.put("top4", t.getTop4());
            vo.put("team", team);
        }

        Map<String, Object> gear = new HashMap<>();
        gear.put("mouse", p.getMouse());
        gear.put("keyboard", p.getKeyboard());
        gear.put("headset", p.getHeadset());
        gear.put("monitor", p.getMonitor());
        gear.put("pad", p.getPad());
        vo.put("gear", gear);

        vo.put("dpi", p.getDpi());
        vo.put("sens", p.getSens());
        vo.put("edpi", p.getEdpi());
        vo.put("rating", p.getRating());
        vo.put("adr", p.getAdr());
        vo.put("kast", p.getKast());
        vo.put("kd", p.getKd());
        vo.put("kpr", p.getKpr());
        vo.put("dpr", p.getDpr());
        vo.put("kills", p.getKills());
        vo.put("deaths", p.getDeaths());
        vo.put("rounds", p.getRounds());
        vo.put("maps", p.getMaps());

        Map<String, Integer> radarVal = new HashMap<>();
        radarVal.put("impact", p.getRadarImpact());
        radarVal.put("damage", p.getRadarDamage());
        radarVal.put("entry", p.getRadarEntry());
        radarVal.put("sniper", p.getRadarSniper());
        radarVal.put("utility", p.getRadarUtility());
        radarVal.put("clutch", p.getRadarClutch());
        List<Map<String, Object>> radar = new ArrayList<>();
        for (List<String> pair : MetaConst.METRIC_KEYS) {
            Map<String, Object> item = new HashMap<>();
            item.put("key", pair.get(0));
            item.put("k", pair.get(1));
            item.put("v", radarVal.getOrDefault(pair.get(0), 0));
            radar.add(item);
        }
        vo.put("radar", radar);
        return vo;
    }
}
