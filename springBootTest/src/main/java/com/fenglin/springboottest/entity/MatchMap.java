package com.fenglin.springboottest.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;

@TableName("match_map")
public class MatchMap {

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    private String matchId;

    private Integer seq;

    private String mapName;

    private String winnerId;

    private Integer winScore;

    private Integer loseScore;

    private Integer halfA;

    private Integer halfB;

    private Integer rounds;

    public Integer getId() { return id; }

    public void setId(Integer id) { this.id = id; }

    public String getMatchId() { return matchId; }

    public void setMatchId(String matchId) { this.matchId = matchId; }

    public Integer getSeq() { return seq; }

    public void setSeq(Integer seq) { this.seq = seq; }

    public String getMapName() { return mapName; }

    public void setMapName(String mapName) { this.mapName = mapName; }

    public String getWinnerId() { return winnerId; }

    public void setWinnerId(String winnerId) { this.winnerId = winnerId; }

    public Integer getWinScore() { return winScore; }

    public void setWinScore(Integer winScore) { this.winScore = winScore; }

    public Integer getLoseScore() { return loseScore; }

    public void setLoseScore(Integer loseScore) { this.loseScore = loseScore; }

    public Integer getHalfA() { return halfA; }

    public void setHalfA(Integer halfA) { this.halfA = halfA; }

    public Integer getHalfB() { return halfB; }

    public void setHalfB(Integer halfB) { this.halfB = halfB; }

    public Integer getRounds() { return rounds; }

    public void setRounds(Integer rounds) { this.rounds = rounds; }
}
