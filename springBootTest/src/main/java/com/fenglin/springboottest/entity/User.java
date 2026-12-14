package com.fenglin.springboottest.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import java.time.LocalDateTime;

@TableName("user")
public class User {

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    private String nick;

    private String email;

    private String password;

    private String teamId;

    private String topics;

    private LocalDateTime createTime;

    public Integer getId() { return id; }

    public void setId(Integer id) { this.id = id; }

    public String getNick() { return nick; }

    public void setNick(String nick) { this.nick = nick; }

    public String getEmail() { return email; }

    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return password; }

    public void setPassword(String password) { this.password = password; }

    public String getTeamId() { return teamId; }

    public void setTeamId(String teamId) { this.teamId = teamId; }

    public String getTopics() { return topics; }

    public void setTopics(String topics) { this.topics = topics; }

    public LocalDateTime getCreateTime() { return createTime; }

    public void setCreateTime(LocalDateTime createTime) { this.createTime = createTime; }
}
