package edu.icesi.wisecuy.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class PageController {

    @GetMapping("/")
    public String home() {
        return "home";
    }

    @GetMapping("/estudiar")
    public String estudiarDashboard() {
        return "estudiar/dashboard";
    }

    @GetMapping("/estudiar/unidad")
    public String estudiarUnidad() {
        return "estudiar/unidad";
    }

    @GetMapping("/estudiar/cuestionario")
    public String estudiarCuestionario() {
        return "estudiar/cuestionario";
    }

    @GetMapping("/estudiar/cuestionario/correcto")
    public String estudiarCuestionarioCorrecto() {
        return "estudiar/cuestionario-correcto";
    }

    @GetMapping("/estudiar/cuestionario/incorrecto")
    public String estudiarCuestionarioIncorrecto() {
        return "estudiar/cuestionario-incorrecto";
    }

    @GetMapping("/estudiar/fichas")
    public String estudiarFichas() {
        return "estudiar/fichas";
    }

    @GetMapping("/estudiar/fichas/respuesta")
    public String estudiarFichasRespuesta() {
        return "estudiar/fichas-respuesta";
    }

    @GetMapping("/estudiar/cuestionario/completado")
    public String estudiarCuestionarioCompletado() {
        return "estudiar/cuestionario-completado";
    }

    @GetMapping("/estudiar/fichas/completado")
    public String estudiarFichasCompletado() {
        return "estudiar/fichas-completado";
    }

    @GetMapping("/jugar/ia")
    public String jugarIA() {
        return "jugar/ia";
    }

    @GetMapping("/jugar/ia/correcto")
    public String jugarIACorrecto() {
        return "jugar/ia-correcto";
    }

    @GetMapping("/jugar/ia/incorrecto")
    public String jugarIAIncorrecto() {
        return "jugar/ia-incorrecto";
    }

    @GetMapping("/jugar/online")
    public String jugarOnline() {
        return "jugar/online";
    }

    @GetMapping("/jugar/partida-terminada")
    public String jugarPartidaTerminada() {
        return "jugar/partida-terminada";
    }

    @GetMapping("/jugar/esperando-rival")
    public String jugarEsperandoRival() {
        return "jugar/esperando-rival";
    }

    @GetMapping("/ranking")
    public String ranking() {
        return "ranking/ranking";
    }

    @GetMapping("/tienda")
    public String tienda() {
        return "tienda/tienda";
    }

    @GetMapping("/tienda/avatar")
    public String tiendaAvatar() {
        return "tienda/avatar";
    }

    @GetMapping("/tienda/convertir")
    public String tiendaConvertir() {
        return "tienda/convertir";
    }

    @GetMapping("/tienda/pago")
    public String tiendaPago() {
        return "tienda/pago";
    }
}