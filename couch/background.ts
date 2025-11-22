/// <reference path="couch.d.ts" />

let backCushion: Cushion | null = null

function initBackground() {
    backCushion = new Cushion(255, 360, 450, 180, false)
}

function paintBackground() {
    backcontext.clearRect(0, 0, cwidth, cheight)

    // 渲染天气背景
    weatherSystem.render(backcontext);

    backcontext.save()

    // 应用天气对阴影的影响
    const weatherParams = weatherSystem.getPhysicsParams();
    const currentWeather = weatherSystem.getCurrentWeather();
    const weatherConfig = weatherSystem.getWeatherConfig(currentWeather);

    backcontext.shadowColor = `rgba(0,0,0,${weatherConfig.shadowOpacity})`
    backcontext.shadowBlur = weatherConfig.shadowBlur

    backCushion!.paint(backcontext, '#0091EA')

    backcontext.shadowColor = '#000'

    backcontext.translate(0, 1)

    couch!.paint(backcontext, 'rgba(55,71,79,0.4)')
    armrest0!.paint(backcontext, 'rgba(55,71,79,0.4)')
    armrest1!.paint(backcontext, 'rgba(55,71,79,0.4)')

    backcontext.restore()
}
