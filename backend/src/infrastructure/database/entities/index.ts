import { PlantaOrm } from './planta.orm';
import { PessoaOrm } from './pessoa.orm';
import { PilarOrm } from './pilar.orm';
import { ReuniaoOrm } from './reuniao.orm';
import { ReuniaoUsuarioOrm } from './reuniao-usuario.orm';
import { ReuniaoPilarOrm } from './reuniao-pilar.orm';
import { IndicadorOrm } from './indicador.orm';
import { IndicadorValorOrm } from './indicador-valor.orm';
import { MetaIndicadorOrm } from './meta-indicador.orm';
import { PlanoAcaoOrm } from './plano-acao.orm';
import { PiapOrm } from './piap.orm';
import { EscalonamentoOrm } from './escalonamento.orm';
import { ComentarioOrm } from './comentario.orm';
import { DashboardSnapshotOrm } from './dashboard-snapshot.orm';

export const entidades = [
  PlantaOrm,
  PessoaOrm,
  PilarOrm,
  ReuniaoOrm,
  ReuniaoUsuarioOrm,
  ReuniaoPilarOrm,
  IndicadorOrm,
  IndicadorValorOrm,
  MetaIndicadorOrm,
  PlanoAcaoOrm,
  PiapOrm,
  EscalonamentoOrm,
  ComentarioOrm,
  DashboardSnapshotOrm,
];
