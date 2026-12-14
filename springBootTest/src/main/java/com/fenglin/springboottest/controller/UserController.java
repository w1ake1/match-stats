package com.fenglin.springboottest.controller;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.fenglin.springboottest.common.Result;
import com.fenglin.springboottest.entity.Player;
import com.fenglin.springboottest.entity.User;
import com.fenglin.springboottest.service.PlayerService;
import com.fenglin.springboottest.service.UserService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** 赛事账号：注册 / 昵称占用检查 / 登录 */
@RestController
@RequestMapping("/api/user")
public class UserController {

    private final UserService userService;
    private final PlayerService playerService;

    public UserController(UserService userService, PlayerService playerService) {
        this.userService = userService;
        this.playerService = playerService;
    }

    /** 昵称占用检查：已收录选手或已注册用户均视为占用 */
    @GetMapping("/check-nick")
    public Result<Map<String, Object>> checkNick(@RequestParam String nick) {
        Map<String, Object> data = new HashMap<>();
        data.put("taken", false);

        Player p = playerService.getOne(
                new QueryWrapper<Player>().apply("LOWER(nick) = LOWER({0})", nick), false);
        if (p != null) {
            data.put("taken", true);
            data.put("by", "player");
            data.put("msg", "该昵称已被选手 " + p.getNick() + " 占用");
            return Result.ok(data);
        }
        User u = userService.getOne(
                new QueryWrapper<User>().apply("LOWER(nick) = LOWER({0})", nick), false);
        if (u != null) {
            data.put("taken", true);
            data.put("by", "user");
            data.put("msg", "该昵称已被注册");
        }
        return Result.ok(data);
    }

    /** 注册 */
    @PostMapping("/register")
    public Result<Map<String, Object>> register(@RequestBody Map<String, Object> body) {
        String nick = str(body.get("nick"));
        String email = str(body.get("email"));
        String password = str(body.get("password"));
        String team = str(body.get("team"));
        Object topics = body.get("topics");

        if (nick == null || nick.isBlank()) {
            return Result.fail("昵称不能为空");
        }
        if (email == null || email.isBlank()) {
            return Result.fail("邮箱不能为空");
        }
        if (password == null || password.length() < 8) {
            return Result.fail("密码至少 8 位");
        }
        // 服务端再查一次占用，防止并发/绕过前端校验
        Player p = playerService.getOne(
                new QueryWrapper<Player>().apply("LOWER(nick) = LOWER({0})", nick), false);
        if (p != null) {
            return Result.fail("该昵称已被选手 " + p.getNick() + " 占用，换一个试试");
        }
        User exist = userService.getOne(
                new QueryWrapper<User>().apply("LOWER(nick) = LOWER({0})", nick), false);
        if (exist != null) {
            return Result.fail("该昵称已被注册");
        }

        User u = new User();
        u.setNick(nick.trim());
        u.setEmail(email.trim());
        u.setPassword(password);
        u.setTeamId(team);
        u.setTopics(topics instanceof List ? String.join(",", ((List<?>) topics).stream()
                .map(String::valueOf).toList()) : str(topics));
        u.setCreateTime(LocalDateTime.now());
        userService.save(u);

        Map<String, Object> data = new HashMap<>();
        data.put("id", u.getId());
        data.put("nick", u.getNick());
        data.put("email", u.getEmail());
        data.put("team", u.getTeamId());
        data.put("topics", topics);
        return Result.ok(data);
    }

    /** 登录（演示用，明文比对） */
    @PostMapping("/login")
    public Result<Map<String, Object>> login(@RequestBody Map<String, Object> body) {
        String nick = str(body.get("nick"));
        String password = str(body.get("password"));
        User u = userService.getOne(
                new QueryWrapper<User>().apply("LOWER(nick) = LOWER({0})", nick == null ? "" : nick), false);
        if (u == null || !u.getPassword().equals(password)) {
            return Result.fail("昵称或密码错误");
        }
        Map<String, Object> data = new HashMap<>();
        data.put("nick", u.getNick());
        data.put("email", u.getEmail());
        data.put("team", u.getTeamId());
        // 注册时未订阅会存成空串，"" .split(",") 会得到 [""]，先判空避免脏数据
        String topics = u.getTopics();
        data.put("topics", (topics == null || topics.isBlank())
                ? List.of()
                : List.of(topics.split(",")));
        return Result.ok(data);
    }

    private static String str(Object o) {
        return o == null ? null : String.valueOf(o);
    }
}
