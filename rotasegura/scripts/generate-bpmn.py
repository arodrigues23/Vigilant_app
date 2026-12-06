#!/usr/bin/env python3
"""Gera docs/bpmn/processo-ocorrencia-rota-segura.bpmn (BPMN 2.0 + Diagram Interchange).

O arquivo é importável no bpmn.io / Camunda Modeler / Bizagi Modeler (Arquivo > Importar > BPMN).
Rode: python3 scripts/generate-bpmn.py
"""
from pathlib import Path
from xml.sax.saxutils import escape

LANES = [
    ("Lane_Usuario", "Usuário (cidadão / motorista / pedestre)"),
    ("Lane_Sistema", "Sistema RotaSegura"),
    ("Lane_Moderacao", "Moderação / Operador de monitoramento"),
]
LANE_H = 200
POOL_X, POOL_Y, LABEL_W = 120, 60, 30

# id, tipo, nome, lane index, x (centro)
NODES = [
    ("Start_Ocorrencia", "startEvent", "Usuário presencia ou é avisado de ocorrência", 0, 200),
    ("Task_Registrar", "userTask", "Registrar ocorrência (local, categoria, severidade, fluxo de pessoas/trânsito)", 0, 330),
    ("Task_Validar", "serviceTask", "Validar dados do relato (RF-05)", 1, 480),
    ("Gw_Valido", "exclusiveGateway", "Dados válidos?", 1, 620),
    ("Task_Corrigir", "userTask", "Corrigir relato", 0, 620),
    ("Task_Classificar", "businessRuleTask", "Classificar risco e definir raio de perigo/atenção", 1, 760),
    ("Task_AtualizarMapa", "serviceTask", "Atualizar mapa, zonas temporárias e feed ao vivo", 1, 910),
    ("Gw_Split", "parallelGateway", "", 1, 1050),
    ("Task_Acompanhar", "userTask", "Confirmar e acompanhar ocorrência", 2, 1180),
    ("Gw_Controlada", "exclusiveGateway", "Situação controlada?", 2, 1330),
    ("Timer_Reavaliar", "intermediateCatchEvent", "Reavaliar em 15 min", 2, 1330),
    ("Task_Encerrar", "userTask", "Encerrar ocorrência e remover zona temporária", 2, 1480),
    ("End_Encerrada", "endEvent", "Ocorrência encerrada", 2, 1620),
    ("Task_SolicitarRota", "userTask", "Informar destino e preferências (evitar pessoas/trânsito)", 0, 1180),
    ("Task_Calcular", "serviceTask", "Calcular rotas candidatas por perfil (Dijkstra) e safetyScore", 1, 1330),
    ("Task_Escolher", "userTask", "Comparar rotas e escolher a recomendada", 0, 1480),
    ("End_Navega", "endEvent", "Usuário segue rota segura", 0, 1620),
]

FLOWS = [
    ("Start_Ocorrencia", "Task_Registrar", ""),
    ("Task_Registrar", "Task_Validar", ""),
    ("Task_Validar", "Gw_Valido", ""),
    ("Gw_Valido", "Task_Corrigir", "Não"),
    ("Task_Corrigir", "Task_Validar", ""),
    ("Gw_Valido", "Task_Classificar", "Sim"),
    ("Task_Classificar", "Task_AtualizarMapa", ""),
    ("Task_AtualizarMapa", "Gw_Split", ""),
    ("Gw_Split", "Task_Acompanhar", ""),
    ("Gw_Split", "Task_SolicitarRota", ""),
    ("Task_Acompanhar", "Gw_Controlada", ""),
    ("Gw_Controlada", "Task_Encerrar", "Sim"),
    ("Gw_Controlada", "Timer_Reavaliar", "Não"),
    ("Timer_Reavaliar", "Task_Acompanhar", ""),
    ("Task_Encerrar", "End_Encerrada", ""),
    ("Task_SolicitarRota", "Task_Calcular", ""),
    ("Task_Calcular", "Task_Escolher", ""),
    ("Task_Escolher", "End_Navega", ""),
]

SIZE = {"startEvent": (36, 36), "endEvent": (36, 36), "intermediateCatchEvent": (36, 36),
        "exclusiveGateway": (50, 50), "parallelGateway": (50, 50)}
DEFAULT_TASK = (130, 80)


def bounds(node):
    nid, typ, _, lane, cx = node
    w, h = SIZE.get(typ, DEFAULT_TASK)
    cy = POOL_Y + lane * LANE_H + LANE_H / 2
    if nid == "Timer_Reavaliar":
        cy += 65  # abaixo do gateway, dentro da mesma raia
    if nid == "Gw_Controlada":
        cy -= 20
    return cx - w / 2, cy - h / 2, w, h


def main():
    by_id = {n[0]: n for n in NODES}
    incoming = {n[0]: [] for n in NODES}
    outgoing = {n[0]: [] for n in NODES}
    for i, (s, t, _) in enumerate(FLOWS):
        fid = f"Flow_{i + 1:02d}"
        outgoing[s].append(fid)
        incoming[t].append(fid)

    proc = []
    proc.append('    <bpmn:laneSet id="LaneSet_1">')
    for li, (lid, lname) in enumerate(LANES):
        proc.append(f'      <bpmn:lane id="{lid}" name="{escape(lname)}">')
        for n in NODES:
            if n[3] == li:
                proc.append(f"        <bpmn:flowNodeRef>{n[0]}</bpmn:flowNodeRef>")
        proc.append("      </bpmn:lane>")
    proc.append("    </bpmn:laneSet>")
    for nid, typ, name, _, _ in NODES:
        attrs = f'id="{nid}"' + (f' name="{escape(name)}"' if name else "")
        if nid == "Gw_Valido":
            attrs += ' default="Flow_04"'
        inner = [f"      <bpmn:incoming>{f}</bpmn:incoming>" for f in incoming[nid]]
        inner += [f"      <bpmn:outgoing>{f}</bpmn:outgoing>" for f in outgoing[nid]]
        if typ == "intermediateCatchEvent":
            inner.append('      <bpmn:timerEventDefinition id="TimerDef_1"><bpmn:timeDuration xsi:type="bpmn:tFormalExpression">PT15M</bpmn:timeDuration></bpmn:timerEventDefinition>')
        proc.append(f"    <bpmn:{typ} {attrs}>")
        proc.extend(inner)
        proc.append(f"    </bpmn:{typ}>")
    for i, (s, t, name) in enumerate(FLOWS):
        fid = f"Flow_{i + 1:02d}"
        nm = f' name="{escape(name)}"' if name else ""
        proc.append(f'    <bpmn:sequenceFlow id="{fid}"{nm} sourceRef="{s}" targetRef="{t}" />')

    pool_w = 1750 - POOL_X
    di = []
    di.append(f'      <bpmndi:BPMNShape id="Participant_1_di" bpmnElement="Participant_1" isHorizontal="true">'
              f'<dc:Bounds x="{POOL_X}" y="{POOL_Y}" width="{pool_w}" height="{LANE_H * len(LANES)}" /></bpmndi:BPMNShape>')
    for li, (lid, _) in enumerate(LANES):
        di.append(f'      <bpmndi:BPMNShape id="{lid}_di" bpmnElement="{lid}" isHorizontal="true">'
                  f'<dc:Bounds x="{POOL_X + LABEL_W}" y="{POOL_Y + li * LANE_H}" width="{pool_w - LABEL_W}" height="{LANE_H}" /></bpmndi:BPMNShape>')
    for n in NODES:
        x, y, w, h = bounds(n)
        marker = ' isMarkerVisible="true"' if n[1] == "exclusiveGateway" else ""
        di.append(f'      <bpmndi:BPMNShape id="{n[0]}_di" bpmnElement="{n[0]}"{marker}>'
                  f'<dc:Bounds x="{x:.0f}" y="{y:.0f}" width="{w}" height="{h}" /></bpmndi:BPMNShape>')
    for i, (s, t, _) in enumerate(FLOWS):
        sx, sy, sw, sh = bounds(by_id[s])
        tx, ty, tw, th = bounds(by_id[t])
        scx, scy, tcx, tcy = sx + sw / 2, sy + sh / 2, tx + tw / 2, ty + th / 2
        if abs(scy - tcy) < 1:
            pts = [(sx + sw, scy), (tx, tcy)] if tcx > scx else [(sx, scy), (tx + tw, tcy)]
        elif abs(scx - tcx) < 1:
            pts = [(scx, sy + sh), (tcx, ty)] if tcy > scy else [(scx, sy), (tcx, ty + th)]
        else:
            start = (sx + sw, scy) if tcx > scx else (scx, sy + sh if tcy > scy else sy)
            pts = [start, (tcx, scy), (tcx, ty if tcy > scy else ty + th)] if tcx > scx else \
                  [start, (scx, tcy), (tx + tw, tcy)]
        wps = "".join(f'<di:waypoint x="{px:.0f}" y="{py:.0f}" />' for px, py in pts)
        di.append(f'      <bpmndi:BPMNEdge id="Flow_{i + 1:02d}_di" bpmnElement="Flow_{i + 1:02d}">{wps}</bpmndi:BPMNEdge>')

    xml = f"""<?xml version="1.0" encoding="UTF-8"?>
<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL"
  xmlns:bpmndi="http://www.omg.org/spec/BPMN/20100524/DI"
  xmlns:dc="http://www.omg.org/spec/DD/20100524/DC"
  xmlns:di="http://www.omg.org/spec/DD/20100524/DI"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  id="Definitions_RotaSegura" targetNamespace="https://ceub.br/es/rotasegura" exporter="RotaSegura generate-bpmn.py" exporterVersion="1.0">
  <bpmn:collaboration id="Collaboration_1">
    <bpmn:participant id="Participant_1" name="RotaSegura — Do relato de ocorrência à rota segura" processRef="Process_OcorrenciaRota" />
  </bpmn:collaboration>
  <bpmn:process id="Process_OcorrenciaRota" name="Registro de ocorrência e recálculo de rota segura" isExecutable="false">
{chr(10).join(proc)}
  </bpmn:process>
  <bpmndi:BPMNDiagram id="BPMNDiagram_1">
    <bpmndi:BPMNPlane id="BPMNPlane_1" bpmnElement="Collaboration_1">
{chr(10).join(di)}
    </bpmndi:BPMNPlane>
  </bpmndi:BPMNDiagram>
</bpmn:definitions>
"""
    out = Path(__file__).resolve().parent.parent / "docs" / "bpmn" / "processo-ocorrencia-rota-segura.bpmn"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(xml, encoding="utf-8")
    print(f"BPMN gerado em {out}")


if __name__ == "__main__":
    main()
