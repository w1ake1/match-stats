package com.fenglin.springboottest.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;

@TableName("match_info")
public class MatchInfo {

    @TableId(value = "id", type = IdType.INPUT)
    private String id;

    private String round;

    private String date;

    private String bo;

    private String teamA;

    private String teamB;

    private Integer scoreA;

    private Integer scoreB;

    private String tag;

    private String head;

    private String facts;

    private String stage;

    private Integer sort;

    private Integer roundsTotal;

    public String getId() { return id; }

    public void setId(String id) { this.id = id; }

    public String getRound() { return round; }

    public void setRound(String round) { this.round = round; }

    public String getDate() { return date; }

    public void setDate(String date) { this.date = date; }

    public String getBo() { return bo; }

    public void setBo(String bo) { this.bo = bo; }

    public String getTeamA() { return teamA; }

    public void setTeamA(String teamA) { this.teamA = teamA; }

    public String getTeamB() { return teamB; }

    public void setTeamB(String teamB) { this.teamB = teamB; }

    public Integer getScoreA() { return scoreA; }

    public void setScoreA(Integer scoreA) { this.scoreA = scoreA; }

    public Integer getScoreB() { return scoreB; }

    public void setScoreB(Integer scoreB) { this.scoreB = scoreB; }

    public String getTag() { return tag; }

    public void setTag(String tag) { this.tag = tag; }

    public String getHead() { return head; }

    public void setHead(String head) { this.head = head; }

    public String getFacts() { return facts; }

    public void setFacts(String facts) { this.facts = facts; }

    public String getStage() { return stage; }

    public void setStage(String stage) { this.stage = stage; }

    public Integer getSort() { return sort; }

    public void setSort(Integer sort) { this.sort = sort; }

    public Integer getRoundsTotal() { return roundsTotal; }

    public void setRoundsTotal(Integer roundsTotal) { this.roundsTotal = roundsTotal; }
}
