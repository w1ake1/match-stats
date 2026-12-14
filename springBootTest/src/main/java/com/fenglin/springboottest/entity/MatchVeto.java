package com.fenglin.springboottest.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;

@TableName("match_veto")
public class MatchVeto {

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    private String matchId;

    private Integer seq;

    private String teamId;

    private String action;

    private String mapName;

    public Integer getId() { return id; }

    public void setId(Integer id) { this.id = id; }

    public String getMatchId() { return matchId; }

    public void setMatchId(String matchId) { this.matchId = matchId; }

    public Integer getSeq() { return seq; }

    public void setSeq(Integer seq) { this.seq = seq; }

    public String getTeamId() { return teamId; }

    public void setTeamId(String teamId) { this.teamId = teamId; }

    public String getAction() { return action; }

    public void setAction(String action) { this.action = action; }

    public String getMapName() { return mapName; }

    public void setMapName(String mapName) { this.mapName = mapName; }
}
