package com.fenglin.springboottest.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;

@TableName("map_stat")
public class MapStat {

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    private String matchId;

    private String mapName;

    private String teamId;

    private String nick;

    private Integer kills;

    private Integer deaths;

    private Double adr;

    private Double kast;

    private Double rating;

    public Integer getId() { return id; }

    public void setId(Integer id) { this.id = id; }

    public String getMatchId() { return matchId; }

    public void setMatchId(String matchId) { this.matchId = matchId; }

    public String getMapName() { return mapName; }

    public void setMapName(String mapName) { this.mapName = mapName; }

    public String getTeamId() { return teamId; }

    public void setTeamId(String teamId) { this.teamId = teamId; }

    public String getNick() { return nick; }

    public void setNick(String nick) { this.nick = nick; }

    public Integer getKills() { return kills; }

    public void setKills(Integer kills) { this.kills = kills; }

    public Integer getDeaths() { return deaths; }

    public void setDeaths(Integer deaths) { this.deaths = deaths; }

    public Double getAdr() { return adr; }

    public void setAdr(Double adr) { this.adr = adr; }

    public Double getKast() { return kast; }

    public void setKast(Double kast) { this.kast = kast; }

    public Double getRating() { return rating; }

    public void setRating(Double rating) { this.rating = rating; }
}
