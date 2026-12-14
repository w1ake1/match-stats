package com.fenglin.springboottest.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;

@TableName("match_duel")
public class MatchDuel {

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    private String matchId;

    private Integer seq;

    private String tag;

    private String mapName;

    private String nickA;

    private String nickB;

    public Integer getId() { return id; }

    public void setId(Integer id) { this.id = id; }

    public String getMatchId() { return matchId; }

    public void setMatchId(String matchId) { this.matchId = matchId; }

    public Integer getSeq() { return seq; }

    public void setSeq(Integer seq) { this.seq = seq; }

    public String getTag() { return tag; }

    public void setTag(String tag) { this.tag = tag; }

    public String getMapName() { return mapName; }

    public void setMapName(String mapName) { this.mapName = mapName; }

    public String getNickA() { return nickA; }

    public void setNickA(String nickA) { this.nickA = nickA; }

    public String getNickB() { return nickB; }

    public void setNickB(String nickB) { this.nickB = nickB; }
}
