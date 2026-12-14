package com.fenglin.springboottest.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;

@TableName("team")
public class Team {

    @TableId(value = "id", type = IdType.INPUT)
    private String id;

    private String name;

    private String cn;

    private String region;

    private String place;

    private String color;

    private String tag;

    private String seed;

    private String path;

    private Integer top4;

    public String getId() { return id; }

    public void setId(String id) { this.id = id; }

    public String getName() { return name; }

    public void setName(String name) { this.name = name; }

    public String getCn() { return cn; }

    public void setCn(String cn) { this.cn = cn; }

    public String getRegion() { return region; }

    public void setRegion(String region) { this.region = region; }

    public String getPlace() { return place; }

    public void setPlace(String place) { this.place = place; }

    public String getColor() { return color; }

    public void setColor(String color) { this.color = color; }

    public String getTag() { return tag; }

    public void setTag(String tag) { this.tag = tag; }

    public String getSeed() { return seed; }

    public void setSeed(String seed) { this.seed = seed; }

    public String getPath() { return path; }

    public void setPath(String path) { this.path = path; }

    public Integer getTop4() { return top4; }

    public void setTop4(Integer top4) { this.top4 = top4; }
}
