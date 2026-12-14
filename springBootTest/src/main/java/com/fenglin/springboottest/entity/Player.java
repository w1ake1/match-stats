package com.fenglin.springboottest.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;

@TableName("player")
public class Player {

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    private String nick;

    private String role;

    private String country;

    private String badge;

    private String teamId;

    private Double rating;

    private Double adr;

    private Double kast;

    private Double kd;

    private Double kpr;

    private Double dpr;

    private Integer kills;

    private Integer deaths;

    private Integer rounds;

    private Integer maps;

    private String mouse;

    private String keyboard;

    private String headset;

    private String monitor;

    private String pad;

    private Integer dpi;

    private Double sens;

    private Integer edpi;

    private Integer radarImpact;

    private Integer radarDamage;

    private Integer radarEntry;

    private Integer radarSniper;

    private Integer radarUtility;

    private Integer radarClutch;

    public Integer getId() { return id; }

    public void setId(Integer id) { this.id = id; }

    public String getNick() { return nick; }

    public void setNick(String nick) { this.nick = nick; }

    public String getRole() { return role; }

    public void setRole(String role) { this.role = role; }

    public String getCountry() { return country; }

    public void setCountry(String country) { this.country = country; }

    public String getBadge() { return badge; }

    public void setBadge(String badge) { this.badge = badge; }

    public String getTeamId() { return teamId; }

    public void setTeamId(String teamId) { this.teamId = teamId; }

    public Double getRating() { return rating; }

    public void setRating(Double rating) { this.rating = rating; }

    public Double getAdr() { return adr; }

    public void setAdr(Double adr) { this.adr = adr; }

    public Double getKast() { return kast; }

    public void setKast(Double kast) { this.kast = kast; }

    public Double getKd() { return kd; }

    public void setKd(Double kd) { this.kd = kd; }

    public Double getKpr() { return kpr; }

    public void setKpr(Double kpr) { this.kpr = kpr; }

    public Double getDpr() { return dpr; }

    public void setDpr(Double dpr) { this.dpr = dpr; }

    public Integer getKills() { return kills; }

    public void setKills(Integer kills) { this.kills = kills; }

    public Integer getDeaths() { return deaths; }

    public void setDeaths(Integer deaths) { this.deaths = deaths; }

    public Integer getRounds() { return rounds; }

    public void setRounds(Integer rounds) { this.rounds = rounds; }

    public Integer getMaps() { return maps; }

    public void setMaps(Integer maps) { this.maps = maps; }

    public String getMouse() { return mouse; }

    public void setMouse(String mouse) { this.mouse = mouse; }

    public String getKeyboard() { return keyboard; }

    public void setKeyboard(String keyboard) { this.keyboard = keyboard; }

    public String getHeadset() { return headset; }

    public void setHeadset(String headset) { this.headset = headset; }

    public String getMonitor() { return monitor; }

    public void setMonitor(String monitor) { this.monitor = monitor; }

    public String getPad() { return pad; }

    public void setPad(String pad) { this.pad = pad; }

    public Integer getDpi() { return dpi; }

    public void setDpi(Integer dpi) { this.dpi = dpi; }

    public Double getSens() { return sens; }

    public void setSens(Double sens) { this.sens = sens; }

    public Integer getEdpi() { return edpi; }

    public void setEdpi(Integer edpi) { this.edpi = edpi; }

    public Integer getRadarImpact() { return radarImpact; }

    public void setRadarImpact(Integer radarImpact) { this.radarImpact = radarImpact; }

    public Integer getRadarDamage() { return radarDamage; }

    public void setRadarDamage(Integer radarDamage) { this.radarDamage = radarDamage; }

    public Integer getRadarEntry() { return radarEntry; }

    public void setRadarEntry(Integer radarEntry) { this.radarEntry = radarEntry; }

    public Integer getRadarSniper() { return radarSniper; }

    public void setRadarSniper(Integer radarSniper) { this.radarSniper = radarSniper; }

    public Integer getRadarUtility() { return radarUtility; }

    public void setRadarUtility(Integer radarUtility) { this.radarUtility = radarUtility; }

    public Integer getRadarClutch() { return radarClutch; }

    public void setRadarClutch(Integer radarClutch) { this.radarClutch = radarClutch; }
}
