package com.fenglin.springboottest.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;

@TableName("event_info")
public class EventInfo {

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    private String name;

    private String en;

    private String tier;

    private String location;

    private String dateRange;

    private String prize;

    private String format;

    private String champion;

    private String peak;

    public Integer getId() { return id; }

    public void setId(Integer id) { this.id = id; }

    public String getName() { return name; }

    public void setName(String name) { this.name = name; }

    public String getEn() { return en; }

    public void setEn(String en) { this.en = en; }

    public String getTier() { return tier; }

    public void setTier(String tier) { this.tier = tier; }

    public String getLocation() { return location; }

    public void setLocation(String location) { this.location = location; }

    public String getDateRange() { return dateRange; }

    public void setDateRange(String dateRange) { this.dateRange = dateRange; }

    public String getPrize() { return prize; }

    public void setPrize(String prize) { this.prize = prize; }

    public String getFormat() { return format; }

    public void setFormat(String format) { this.format = format; }

    public String getChampion() { return champion; }

    public void setChampion(String champion) { this.champion = champion; }

    public String getPeak() { return peak; }

    public void setPeak(String peak) { this.peak = peak; }
}
