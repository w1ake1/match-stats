package com.fenglin.springboottest.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;

@TableName("stat_item")
public class StatItem {

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    private String value;

    private String label;

    private Integer sort;

    public Integer getId() { return id; }

    public void setId(Integer id) { this.id = id; }

    public String getValue() { return value; }

    public void setValue(String value) { this.value = value; }

    public String getLabel() { return label; }

    public void setLabel(String label) { this.label = label; }

    public Integer getSort() { return sort; }

    public void setSort(Integer sort) { this.sort = sort; }
}
